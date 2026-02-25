import { useState, useEffect } from "react";
import { facilityStructureService, Building } from "@/services/facilityStructureService";
import { useAppSelector } from "@/app/hook";

interface BuildingOption {
  name: string;
  code: string; // referenceId veya id
  id?: string;
  referenceId?: string;
}

interface UseBuildingsListReturn {
  buildingOptions: BuildingOption[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useBuildingsList = (): UseBuildingsListReturn => {
  const [buildingOptions, setBuildingOptions] = useState<BuildingOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Redux'tan token'ı al
  const auth = useAppSelector((state) => state.auth);
  const token = auth.auth.token;

  const fetchBuildings = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!token) {
        throw new Error("No authentication token available");
      }

      const buildings = await facilityStructureService.getBuildings(token);

      // Building'leri dropdown formatına çevir
      const options: BuildingOption[] = buildings
        .filter((building: Building) => building.name || building.siteName) // İsmi olan building'leri al
        .map((building: Building) => ({
          name: building.name || "Unknown Building",
          code: building.key || "",
          id: building.id,
          referenceId: building.referenceId,
        }));

      setBuildingOptions(options);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch buildings";
      setError(errorMessage);
      console.error("Error in useBuildingsList:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchBuildings();
    }
  }, [token]);

  return {
    buildingOptions,
    loading,
    error,
    refetch: fetchBuildings,
  };
};
