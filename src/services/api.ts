

export interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

export interface ApiResponse {
  data: Artwork[];
  pagination: {
    total: number;
    total_pages: number;
    current_page: number;
  };
}

export const fetchArtworks = async (page: number): Promise<ApiResponse> => {
  const response = await fetch(
    `https://api.artic.edu/api/v1/artworks?page=${page}`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch artworks');
  }
  const json = await response.json();
  return {
    data: json.data,
    pagination: json.pagination
  };
};
