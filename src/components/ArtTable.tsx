import React, { useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import type { DataTablePageEvent } from 'primereact/datatable';
import { fetchArtworks } from '../services/api';
import type { Artwork } from '../services/api';
import 'primeicons/primeicons.css';
import './ArtTable.css';

const ArtTable: React.FC = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMap, setSelectedMap] = useState<Map<number, Artwork>>(new Map());
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [autoSelectCount, setAutoSelectCount] = useState<number>(0);
  const overlayRef = useRef<OverlayPanel>(null);

  const rowsPerPage = 12; 

  useEffect(() => {
    loadArtworks(currentPage);
  }, [currentPage]);

  const loadArtworks = async (page: number) => {
    setLoading(true);
    try {
      const response = await fetchArtworks(page);
      setArtworks(response.data);
      setTotalRecords(response.pagination.total);
    } catch (error) {
      console.error('Error loading artworks:', error);
    } finally {
      setLoading(false);
    }
  };

  const onPageChange = (event: DataTablePageEvent) => {
    const nextPage = (event.page ?? 0) + 1;
    setCurrentPage(nextPage);
  };

  const handleSelectionChange = (selected: Artwork[]) => {
    const newMap = new Map(selectedMap);
    const newDeselected = new Set(deselectedIds);

    artworks.forEach((art) => {
      const isSelected = selected.find((s) => s.id === art.id);
      if (isSelected) {
        newMap.set(art.id, art);
        newDeselected.delete(art.id);
      } else {
        newMap.delete(art.id);
        newDeselected.add(art.id);
      }
    });

    setSelectedMap(newMap);
    setDeselectedIds(newDeselected);
  };

  const getSelectedForCurrentPage = () =>
    artworks.filter((art) => selectedMap.has(art.id));

  const handleAutoSelect = async () => {
    const newMap = new Map(selectedMap);
    const seen = new Set<number>();
    let collected = 0;
    let page = 1;
    const totalPages = Math.ceil(totalRecords / rowsPerPage);

    while (collected < autoSelectCount && page <= totalPages) {
      try {
        const res = await fetchArtworks(page);
        for (const art of res.data) {
          if (
            !newMap.has(art.id) &&
            !deselectedIds.has(art.id) &&
            !seen.has(art.id)
          ) {
            newMap.set(art.id, art);
            seen.add(art.id);
            collected++;
          }
          if (collected >= autoSelectCount) break;
        }
        page++;
      } catch (e) {
        break;
      }
    }
    setSelectedMap(newMap);
    overlayRef.current?.hide();
    setAutoSelectCount(0);
  };

  const renderInscriptions = (rowData: Artwork) =>
    rowData.inscriptions?.trim() ? rowData.inscriptions : '—';

  const headerWithDropdown = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <span style={{ fontWeight: 'bold' }}>Select</span>
      <Button
        icon="pi pi-chevron-down"
        className="p-button-rounded p-button-text p-button-sm"
        onClick={(e) => overlayRef.current?.toggle(e)}
      />
      <OverlayPanel ref={overlayRef} showCloseIcon dismissable>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <InputNumber
            value={autoSelectCount}
            onValueChange={(e) => setAutoSelectCount(e.value || 0)}
            min={1}
            max={100}
            placeholder="Select rows..."
            inputStyle={{ width: '100%' }}
            style={{ fontWeight: 600, backgroundColor: '#0d6efd', border: 'none' }}
          />
          <Button
            label="Select"
            className="p-button-sm p-button-primary"
            style={{ fontWeight: 600, backgroundColor: '#0d6efd', border: 'none' }}
            onClick={handleAutoSelect}
            disabled={!autoSelectCount || autoSelectCount <= 0}
          />
        </div>
      </OverlayPanel>
    </div>
  );

  return (
    <div className="art-table-container">
      <h2>🎨 Artworks Table</h2>
      <p style={{ fontSize: '0.95rem', color: '#555' }}>
        ✅ Total Selected: <strong>{selectedMap.size}</strong>
      </p>

      <DataTable
        value={artworks}
        dataKey="id"
        paginator
        rows={rowsPerPage}
        first={(currentPage - 1) * rowsPerPage}
        totalRecords={totalRecords}
        loading={loading}
        onPage={onPageChange}
        lazy
        selectionMode="multiple"
        selection={getSelectedForCurrentPage()}
        onSelectionChange={(e) => handleSelectionChange(e.value)}
      >
        <Column
          selectionMode="multiple"
          header={headerWithDropdown}
          style={{ width: '3rem' }}
        />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Origin" />
        <Column field="artist_display" header="Artist" />
        <Column header="Inscriptions" body={renderInscriptions} />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>
    </div>
  );
};

export default ArtTable;
