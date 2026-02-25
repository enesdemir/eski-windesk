interface StructureResponse {
  key: string;
  [key: string]: any;
}

interface Building {
  id?: string;
  referenceId?: string;
  name?: string;
  siteName?: string;
  [key: string]: any;
}

interface LazyLoadingResponse {
  children: Building[];
  [key: string]: any;
}

class FacilityStructureService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_FACILITY || "http://localhost:3010";
  }

  async getMainStructure(token: string): Promise<StructureResponse> {
    const response = await fetch(`${this.baseUrl}structure/main/structure`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch main structure: ${response.statusText}`);
    }
    return response.json();
  }

  async getBuildingsByKey(key: string, token: string): Promise<LazyLoadingResponse> {
    const response = await fetch(`${this.baseUrl}structures/lazyLoadingByKey`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ key }),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch buildings: ${response.statusText}`);
    }
    return response.json();
  }

  async getBuildings(token: string): Promise<Building[]> {
    try {
      // İlk olarak main structure'dan key'i al
      const mainStructure = await this.getMainStructure(token);

      if (!mainStructure.properties.key) {
        throw new Error("No key found in main structure response");
      }

      // Key ile building'leri çek
      const buildingsResponse = await this.getBuildingsByKey(mainStructure.properties.key, token);

      return buildingsResponse.children || [];
    } catch (error) {
      console.error("Error fetching buildings:", error);
      throw error;
    }
  }
}

export const facilityStructureService = new FacilityStructureService();
export type { Building };
