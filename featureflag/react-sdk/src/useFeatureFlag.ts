// useFeatureFlag.ts
import { useEffect, useState } from "react";
import { useFeatureFlagSDK } from "./FeatureFlagContext"; // adjust path as needed

/**
 * Hook to check if a feature flag is enabled.
 * @param featureKey - the feature flag key to check.
 * @param context - optional context with customerInstance.
 * @returns boolean indicating if the feature is enabled.
 */
export function useFeatureFlag(
  featureKey: string,
  context?: { customerInstance?: string }
): boolean {
  const { sdk, isLoading, version } = useFeatureFlagSDK();
  const [enabled, setEnabled] = useState<boolean>(false);

  useEffect(() => {
    if (!isLoading) {
      sdk.isFeatureEnabled(featureKey, context)
        .then(setEnabled)
        .catch((error) => {
          console.error("Error checking feature flag", error);
          setEnabled(false);
        });
    }
  }, [featureKey, context?.customerInstance, sdk, isLoading, version]);

  return enabled;
}
