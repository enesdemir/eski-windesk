import React, { useEffect, useMemo, useRef, useState } from "react";
import { type Control, type FieldValues, type UseFormReturn, useForm } from "react-hook-form";

import CustomUserGraphql from "@/components/CustomUserGraphql/CustomUserGraphql";
import CustomWorkSpaceGroupSingle from "@/components/CustomWorkSpaceGroupSingle/CustomWorkSpaceGroupSingle";
import CustomWorkOrderClassification from "@/components/CustomWorkOrderClassification/CustomWorkOrderClassification";
import CustomTaskLocationTreeMultiple from "@/components/CustomTaskLocationTreeMultiple/CustomTaskLocationTreeMultiple";

type FilterElementOptions = {
  value?: unknown;
  filterCallback?: (value: unknown) => void;
};

export function HelpDeskAssignedUserColumnFilter({ options }: { options: FilterElementOptions }) {
  const { control, setValue, watch, reset } = useForm({
    defaultValues: {
      assignedUser: (options?.value as string | null | undefined) ?? null,
    },
  });

  const assignedUser = watch("assignedUser");

  useEffect(() => {
    reset({ assignedUser: (options?.value as string | null | undefined) ?? null });
  }, [options?.value, reset]);

  useEffect(() => {
    options?.filterCallback?.(assignedUser ?? null);
  }, [assignedUser, options?.filterCallback]);

  return (
    <CustomUserGraphql
      fieldLabel=""
      name="assignedUser"
      placeholder=""
      control={control as unknown as Control<FieldValues>}
      errors={{}}
      setValue={setValue as unknown as UseFormReturn<FieldValues>["setValue"]}
      selectedData={typeof options?.value === "string" ? options.value : undefined}
      className="hidden"
    />
  );
}

export function HelpDeskAssignedGroupColumnFilter({
  options,
  workSpaceId,
}: {
  options: FilterElementOptions;
  workSpaceId?: string | number | null;
}) {
  const { control, watch, reset } = useForm({
    defaultValues: {
      assignedGroup: (options?.value as number | null | undefined) ?? null,
    },
  });

  const assignedGroup = watch("assignedGroup");

  useEffect(() => {
    reset({ assignedGroup: (options?.value as number | null | undefined) ?? null });
  }, [options?.value, reset]);

  useEffect(() => {
    options?.filterCallback?.(assignedGroup ?? null);
  }, [assignedGroup, options?.filterCallback]);

  return (
    <CustomWorkSpaceGroupSingle
      fieldLabel=""
      name="assignedGroup"
      placeholder=""
      control={control}
      errors={{}}
      workSpaceId={workSpaceId}
      className="hidden"
    />
  );
}

export function HelpDeskPriorityColumnFilter({ options }: { options: FilterElementOptions }) {
  const { control, watch, reset } = useForm({
    defaultValues: {
      priority: (options?.value as string | null | undefined) ?? null,
    },
  });

  const priority = watch("priority");

  useEffect(() => {
    reset({ priority: (options?.value as string | null | undefined) ?? null });
  }, [options?.value, reset]);

  useEffect(() => {
    options?.filterCallback?.(priority ?? null);
  }, [priority, options?.filterCallback]);

  return (
    <CustomWorkOrderClassification
      fieldLabel=""
      name="priority"
      placeholder=""
      control={control as unknown as Control<FieldValues>}
      errors={{}}
      classificationLabel="Priority"
      className="hidden"
    />
  );
}

export function HelpDeskLocationColumnFilter({ options }: { options: FilterElementOptions }) {
  const [selectedSpaces, setSelectedSpaces] = useState<string[]>(() =>
    Array.isArray(options?.value) ? (options.value as string[]) : [],
  );
  const [selectedSpaceMultipleKeys, setSelectedSpaceMultipleKeys] = useState<
    Record<string, boolean> | undefined | null
  >(null);

  // Keep local state in sync when filter value changes externally (e.g. cleared)
  useEffect(() => {
    if (!options) return;
    if (Array.isArray(options.value)) {
      setSelectedSpaces(options.value as string[]);
      return;
    }
    if (!options.value) {
      setSelectedSpaces([]);
      setSelectedSpaceMultipleKeys(null);
    }
  }, [options?.value]);

  const filterCallbackRef = useRef(options?.filterCallback);
  filterCallbackRef.current = options?.filterCallback;
  useEffect(() => {
    filterCallbackRef.current?.(selectedSpaces.length > 0 ? selectedSpaces : null);
  }, [selectedSpaces]);

  // We still pass a form control because the component expects it; value is driven by our local states.
  const { control } = useForm({
    defaultValues: {
      requestedSpacesMultiple: selectedSpaces,
    },
  });

  const locationData = useMemo(() => (Array.isArray(selectedSpaces) ? selectedSpaces : []), [selectedSpaces]);

  return (
    <div className="helpdesk-location-column-filter" style={{ minWidth: 320 }}>
      <CustomTaskLocationTreeMultiple
        name="requestedSpacesMultiple"
        control={control}
        errors={{}}
        data={locationData}
        setSelectedSpace={setSelectedSpaces}
        placeholder=""
        selectedSpaceMultipleKeys={selectedSpaceMultipleKeys}
        setSelectedSpaceMultipleKeys={setSelectedSpaceMultipleKeys}
        className="text-sm font-medium line-height-1"
        fieldLabel=""
      />
    </div>
  );
}
