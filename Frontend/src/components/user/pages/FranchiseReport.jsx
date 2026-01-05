import React, { useState, useEffect, useMemo, Fragment } from "react";
import instance from "../api/axios.js";
import { Listbox, Transition } from "@headlessui/react";
import {
  Upload,
  Search,
  ChevronDown,
  RotateCw,
  Users,
  IndianRupee,
  Check,
} from "lucide-react";
import { toast } from "react-toastify";

function FranchiseReport() {
  const [customers, setCustomers] = useState([]);
  const [daysFilter, setDaysFilter] = useState(7);

  const dayOptions = [
    { label: "7 Days", value: 7 },
    { label: "30 Days", value: 30 },
    { label: "60 Days", value: 60 },
    { label: "180 Days", value: 180 },
    { label: "365 Days", value: 365 },
  ];

  // fetch customers from backend
  useEffect(() => {
    instance
      .get(`/payments-user`)
      .then((res) => {
        const mapped = (res.data.payments || []).map((item) => ({
          date: new Date(item.date).toLocaleDateString("en-GB"), // DD/MM/YYYY
          name: item.customerName,
          mobile: item.phone,
          service: Array.isArray(item.service) && item.service.length > 0
            ? item.service
            : item.serviceName
              ? [{ servicename: item.serviceName, amount: item.amount }]
              : [],
          payment: Array.isArray(item.service)
            ? item.service.reduce((sum, s) => sum + Number(s.amount), 0)
            : Number(item.amount) || 0,
          centreId: item.user?.centre_id || "",
          ownerMobile: item.user?.mobile || "",
        }));

        setCustomers(mapped);

      })
      .catch((err) => {
        toast.error(err.response?.data?.message || err.message);
      });
  }, []);

  // utility to parse DD/MM/YYYY into Date
  const parseDate = (str) => {
    const [day, month, year] = str.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  // filter customers whenever filter changes
  const filteredCustomers = useMemo(() => {
    let data = customers;
    // default: filter by days
    const now = new Date();
    return data.filter((c) => {
      const custDate = parseDate(c.date);
      const diffDays = Math.floor((now - custDate) / (1000 * 60 * 60 * 24));
      return diffDays <= daysFilter;
    });
  }, [daysFilter, customers,]);
  return (
    <div className="p-5  h-screen w-full">
      <h1 className="text-2xl font-bold text-[#00BBA7] text-center">Franchise Report</h1>
      <hr className="text-[#00BBA7] mt-5" />
      <div className="flex justify-end items-center mt-4">
        {/* Headless UI Dropdown */}
        <div className="relative w-40">
          <Listbox value={daysFilter} onChange={setDaysFilter}>
            <div className="relative">
              <Listbox.Button className="relative w-full cursor-default rounded-md border bg-gray-100 py-2 pl-3 pr-8 text-left text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <span>
                  {dayOptions.find((opt) => opt.value === daysFilter)?.label}
                </span>
                <ChevronDown
                  size={16}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
                />
              </Listbox.Button>
              <Transition
                as={Fragment}
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white py-1 text-sm shadow-lg focus:outline-none">
                  {dayOptions.map((opt) => (
                    <Listbox.Option
                      key={opt.value}
                      value={opt.value}
                      className={({ active }) =>
                        `relative cursor-pointer select-none py-2 pl-8 pr-4 ${active ? "bg-blue-100 text-blue-900" : "text-gray-900"
                        }`
                      }
                    >
                      {({ selected }) => (
                        <>
                          <span
                            className={`block truncate ${selected ? "font-medium" : "font-normal"
                              }`}
                          >
                            {opt.label}
                          </span>
                          {selected && (
                            <span className="absolute inset-y-0 left-2 flex items-center text-blue-600">
                              <Check size={16} />
                            </span>
                          )}
                        </>
                      )}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </Transition>
            </div>
          </Listbox>
        </div>
      </div>

      {/* summary cards */}
      <div className="flex gap-6 mt-8">
        <div className="bg-[#F9FEFD] p-5 rounded-xl border border-gray-200 shadow-sm w-72">
          <h2 className="text-gray-600 text-sm font-medium">
            Number of Customers
          </h2>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-2xl font-bold text-gray-900">
              {filteredCustomers.length}
            </p>
            <span className="text-xs font-semibold text-[rgb(var(--brand-primary))] bg-green-50 px-2 py-0.5 rounded-full">
              +12%
            </span>
            <div className="bg-green-50 p-1.5 rounded-md text-[rgb(var(--brand-primary))]">
              <Users size={18} />
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-2">
            Total number of customers in last {daysFilter} days
          </p>
        </div>

        <div className="bg-[#F9FEFD] p-5 rounded-xl border border-gray-200 shadow-sm w-72">
          <h2 className="text-gray-600 text-sm font-medium">Total Revenue</h2>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-2xl font-bold text-gray-900">
              ₹
              {filteredCustomers
                .reduce((sum, c) => sum + c.payment, 0)
                .toLocaleString()}
            </p>
            <span className="text-xs font-semibold text-[rgb(var(--brand-primary))] bg-green-50 px-2 py-0.5 rounded-full">
              +18%
            </span>
            <div className="bg-green-50 p-1.5 rounded-md text-[rgb(var(--brand-primary))]">
              <IndianRupee size={18} />
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-2">
            Users active in last {daysFilter} days
          </p>
        </div>
      </div>

      {/* table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 mt-8">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Customers</h2>
            <p className="text-sm text-gray-500 mt-1">
              Walk-in customers and their details
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[rgb(var(--brand-primary))]">
                <th
                  className="text-left py-3 px-6 text-white font-medium text-sm"
                  style={{ borderTopLeftRadius: "13px" }}
                >
                  Date
                </th>
                <th className="text-left py-3 px-6 text-white font-medium text-sm">
                  Name
                </th>
                <th className="text-left py-3 px-6 text-white font-medium text-sm">
                  Mobile
                </th>
                <th className="text-left py-3 px-6 text-white font-medium text-sm">
                  Service
                </th>
                <th
                  className="text-left py-3 px-6 text-white font-medium text-sm"
                  style={{ borderTopRightRadius: "13px" }}
                >
                  Payment
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-4 px-6 text-gray-700 text-sm">
                      {customer.date}
                    </td>
                    <td className="py-4 px-6 text-gray-900 text-sm font-medium">
                      {customer.name}
                    </td>
                    <td className="py-4 px-6 text-gray-700 text-sm">
                      {customer.mobile}
                    </td>
                    <td className="py-4 px-6 text-gray-700 text-sm">
                      {customer.service.map((s, index) => (
                        <span key={s._id || index}>
                          {s.servicename} - ({s.amount})
                          {index < customer.service.length - 1 ? " ,  " : ""}
                        </span>
                      ))}
                    </td>
                    <td className="py-4 px-6 text-gray-900 text-sm font-medium">
                      {customer.service.reduce((sum, s) => sum + Number(s.amount), 0)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-6 text-gray-500 text-sm"
                  >
                    No customers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default FranchiseReport;
