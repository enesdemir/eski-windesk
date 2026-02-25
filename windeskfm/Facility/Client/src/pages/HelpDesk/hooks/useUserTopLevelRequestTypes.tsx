import { useState, useEffect } from "react";
import UsersService from "@/services/users";

interface TopLevelRequestType {
  requestTypeReferenceId: string;
  requestTypeReferenceCode: string;
}

interface UseUserTopLevelRequestTypesReturn {
  data: TopLevelRequestType[] | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const useUserTopLevelRequestTypes = (): UseUserTopLevelRequestTypesReturn => {
  const [data, setData] = useState<TopLevelRequestType[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTopLevelRequestTypes = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await UsersService.getTopLevelIssueRequestTypes();
      setData(response.data);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "Failed to fetch top level request types";
      setError(errorMessage);
      console.error("Error in useUserTopLevelRequestTypes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopLevelRequestTypes();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchTopLevelRequestTypes,
  };
};

export default useUserTopLevelRequestTypes;

