import React from "react";

interface CheckBoxProps {
  label?: string;
  values?: string[];
  checked: any; // single selected value
  onClick: (value: string | string[]) => void;
}

const CheckBox: React.FC<CheckBoxProps> = ({ values, checked, label, onClick }) => {
  const isMulti = Array.isArray(checked);

  return (
    <div className="flex flex-col m-2">
      {label && (
        <label className="text-labelText text-xs font-semibold mb-1">
          {label}
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {values&&values?.map((value) => (
          <label
            key={value}
            className="flex items-center rounded-sm text-labelText text-xs font-semibold px-2 py-1 cursor-pointer"
          >
            <input
              type={isMulti ? "checkbox" : "radio"}
              name={label} // same name for single-select group
              value={value}
              checked={isMulti ? checked.includes(value) : checked === value}
              onChange={() =>
                isMulti
                  ? onClick(
                      checked.includes(value)
                        ? checked.filter((item: string) => item !== value)
                        : [...checked, value],
                    )
                  : onClick(value)
              }
              className="mr-2"
            />
            {value}
          </label>
        ))}
      </div>
    </div>
  );
};

export default CheckBox;
