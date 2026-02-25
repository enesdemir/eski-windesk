import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox, CheckboxChangeEvent } from "primereact/checkbox";
import { MultiSelect } from "primereact/multiselect";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import schema from "yup/lib/schema";

export const SettingsTab = () => {
  const [data, setData] = useState<any>();
  const [selectedSpareIncludeItem, setSelectedSpareIncludeItem] = useState<any>([]);
  const [spareWarehouseData, setSpareWarehouseData] = useState<Node[]>([]);
  const [selectedSpareWarehouses, setSelectedSpareWarehouses] = useState<any>([]);
  const [selectedStatusChangeItem, setSelectedStatusChangeItem] = useState<any>([]);
  const [selectedSettingsItem, setSelectedSettingsItem] = useState<any>([]);

  const schema = yup.object({});

  const {
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const settingsItemList = [
    {
      id: "1",
      content: "Spare Included",
      addictionStatus: true,
    },
    {
      id: "2",
      content: "All checklist have to be completed before completed stated",
      addictionStatus: false,
    },
    {
      id: "3",
      content: "All spare checks have to be completed before completed state",
      addictionStatus: false,
    },
    {
      id: "4",
      content: "Autho place order when there is not enough spare (preview)",
      addictionStatus: false,
    },
    {
      id: "5",
      content: "Inform group when extra spare used",
      addictionStatus: true,
    },
    {
      id: "6",
      content: "Inform group when any component event (failure, out of office, hek?) in this plan)",
      addictionStatus: true,
    },
  ];

  const onSettingsItemChange = (e: CheckboxChangeEvent) => {
    let _selectedSettingsItem = [...selectedSettingsItem];

    if (e.checked) _selectedSettingsItem.push(e.value);
    else _selectedSettingsItem = _selectedSettingsItem.filter((item) => item.id !== e.value.id);

    setSelectedSettingsItem(_selectedSettingsItem);
  };

  return (
    <>
      <div className="card justify-content-center">
        <div className=" flex-column gap-3">
          {settingsItemList.map((item, i) => {
            return (
              <div key={i} className="align-items-center">
                <div className="grid">
                  <div className="col-8">
                    <Checkbox
                      inputId={item.id}
                      name="settings"
                      value={item}
                      onChange={onSettingsItemChange}
                      checked={selectedSettingsItem.some((setting: any) => setting.id === item.id)}
                    />
                    <label htmlFor={item.id} className="ml-2">
                      {item.content}
                    </label>
                  </div>
                  {item.addictionStatus ? (
                    <div className="col-4">
                      <div className="grid">
                        {console.log(item.id === "1", "itemid")}
                        <div className={item.id !== "1" ? "col-12" : "col-5"}>
                          <form>
                            <Controller
                              //   defaultValue={data?.spareWarehouses || []}
                              name="spareWarehouses"
                              control={control}
                              render={({ field }) => (
                                <MultiSelect
                                  value={selectedSpareWarehouses}
                                  filter
                                  onChange={(e) => {
                                    field.onChange(e.value);
                                    setSelectedSpareWarehouses(e.value);
                                  }}
                                  options={spareWarehouseData || []}
                                  optionLabel="name"
                                  display="chip"
                                  placeholder="Select Spare Warehouses"
                                  style={{ width: "100%" }}
                                  minLength={1}
                                />
                              )}
                            />
                          </form>
                        </div>
                        {item.id === "1" ? (
                          <div className="col">
                            <div className="border-1 border-gray-500" style={{ padding: "0.5rem" }}>
                              Chips
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
