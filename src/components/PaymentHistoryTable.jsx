"use client";
import { useState, useEffect, useRef } from "react";
import api from "@/lib/axios";
import { FiSearch } from "react-icons/fi";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";


export default function PaymentHistoryTable() {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchField, setSearchField] = useState("all");
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get("/api/v1/transactions/payments");
        const fetched = res.data?.data?.transactions || [];
        setTransactions(fetched);
      } catch (err) {
        console.error(err);
        setError("Failed to load payment history.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };
    if (filterOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filterOpen]);

  // Helper function to get the field value safely and convert to string
  const getFieldValue = (item, field) => {
    if (field === "all") {
      const plansText = item.plans_purchased?.map(plan => plan.plan_title).join(' ') || '';
      return (
        `${item.service_category} ${item.transaction_type} ${item.operation_type} ${item.amount} ${item.credits_used} ${item.tax_amount} ${item.final_amount} ${item.currency} ${item.payment_method} ${item.status} ${plansText}`
      ).toLowerCase();
    }
    return (item[field] ?? "").toString().toLowerCase();
  };

  // Filter transactions by search term and selected date
  const filteredData = transactions.filter((t) => {
    if (searchTerm.trim()) {
      const fieldValue = getFieldValue(t, searchField);
      if (!fieldValue.includes(searchTerm.toLowerCase())) {
        return false;
      }
    }
    if (selectedDate) {
      const transactionDate = new Date(t.date);
      if (
        transactionDate.getFullYear() !== selectedDate.getFullYear() ||
        transactionDate.getMonth() !== selectedDate.getMonth() ||
        transactionDate.getDate() !== selectedDate.getDate()
      ) {
        return false;
      }
    }
    return true;
  });

  function formatLabel(text) {
    if (!text) return "";
    return text
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  if (loading) {
    return (
      <div className="p-4 text-center text-gray-500">
        Loading payment history...
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="xl:p-3 mx-auto w-full h-full bg-white rounded-xl">
      <h2 className="text-[#1C252E] font-semibold text-lg mb-4">
        Payment History
      </h2>

      <div className="w-full h-[90%] xl:mt-10 rounded-[10px] flex flex-col justify-between">
        <div className="w-full my-4">
          {/* Search and Date Filter Container */}
          <div
            className="flex flex-row items-center gap-2 xl:gap-4 w-[95%] mx-auto xl:mx-0 xl:w-full xl:max-w-[1200px] xl:ml-3 relative z-50 overflow-x-auto"
            ref={dropdownRef}
          >
            {/* Search input with icon */}
            <div className="relative flex-shrink-0 w-[50%] xl:w-[250px] max-w-full">
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-[#E5E7EB] h-12 rounded-md py-2 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:outline-none w-full "
                aria-label="Search transactions"
              />
              <FiSearch
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>

            {/* Shadcn DatePicker */}
            <div className="flex-shrink-0 w-[45%] xl:w-[180px]">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full h-10 border border-[#E5E7EB] justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "dd/MM/yyyy") : "Filter by date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date > new Date()}
                    initialFocus
                  />
                  {selectedDate && (
                    <div className="p-3 border-t">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setSelectedDate(null)}
                      >
                        Clear
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Table container */}
          <div className="overflow-x-auto mt-4">
            <div className="max-h-[55vh] overflow-y-auto relative min-w-full">
              <table className="w-full text-sm table-fixed border-collapse min-w-full">
                <thead className="bg-[#F4F6F8] sticky top-0 z-10">
                  <tr className="text-[#6B7280] font-medium text-left">
                    <th className="px-4 py-4 w-[60px] min-w-[60px]">Sl No</th>
                    <th className="px-4 py-4 w-[120px] min-w-[120px]">Date</th>
                    <th className="px-4 py-4 w-[140px] min-w-[140px]">Service Category</th>
                    <th className="px-4 py-4 w-[200px] min-w-[200px]">Plans Purchased</th>
                    <th className="px-4 py-4 w-[100px] min-w-[100px]">Amount</th>
                    <th className="px-4 py-4 w-[80px] min-w-[80px]">Credits</th>
                    <th className="px-4 py-4 w-[100px] min-w-[100px]">Final Amount</th>
                    <th className="px-4 py-4 w-[140px] min-w-[140px]">Payment Method</th>
                    <th className="px-4 py-4 w-[100px] min-w-[100px]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="text-center py-6 text-gray-500"
                      >
                        No transactions found.
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item, index) => (
                      <tr key={index} className="bg-white">
                        <td className="px-4 py-2 border border-[#919EAB33] w-[60px] min-w-[60px]">
                          {index + 1}
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] w-[120px] min-w-[120px]">
                          {new Date(item.date).toLocaleDateString("en-GB")}
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] capitalize w-[140px] min-w-[140px]">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            item.service_category === 'rental' ? 'bg-blue-100 text-blue-700' :
                            item.service_category === 'seeking' ? 'bg-purple-100 text-purple-700' :
                            item.service_category === 'companion' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {formatLabel(item.service_category)}
                          </span>
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] w-[200px] min-w-[200px]">
                          <div className="space-y-1">
                            {item.plans_purchased?.map((plan, planIndex) => (
                              <div key={planIndex} className="text-xs">
                                <div className="font-medium text-gray-900">{plan.plan_title}</div>
                                <div className="text-gray-600">${plan.plan_price} × {plan.quantity}</div>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] w-[100px] min-w-[100px]">
                          <div className="text-sm">
                            <div className="font-medium">${item.amount?.toFixed(2) || '0.00'}</div>
                            {item.tax_amount > 0 && (
                              <div className="text-xs text-gray-500">Tax: ${item.tax_amount?.toFixed(2)}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] w-[80px] min-w-[80px] text-center">
                          <span className="text-sm font-medium text-orange-600">{item.credits_used || 0}</span>
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] w-[100px] min-w-[100px]">
                          <span className="text-sm font-semibold text-gray-900">${item.final_amount?.toFixed(2) || '0.00'}</span>
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] capitalize w-[140px] min-w-[140px]">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            item.payment_method === 'link' ? 'bg-blue-100 text-blue-700' :
                            item.payment_method === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {item.payment_method?.replace(/_/g, " ") || 'N/A'}
                          </span>
                        </td>
                        <td className="px-4 py-2 border border-[#919EAB33] w-[100px] min-w-[100px]">
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-medium ${
                              item.status?.toLowerCase() === "completed" ||
                              item.status?.toLowerCase() === "success"
                                ? "bg-green-100 text-green-700"
                                : item.status?.toLowerCase() === "pending"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                            } capitalize`}
                          >
                            {item.status || 'Unknown'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Pagination placeholder */}
        <div className="flex items-center justify-between mx-4 my-4 text-sm text-[#6B7280]">
          <div className="flex items-center gap-1">
            <span>Rows per page:</span>
            <select className="bg-transparent outline-none" defaultValue="10">
              <option value="5">5</option>
              <option value="10">10</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span>
              1–{filteredData.length} of {transactions.length}
            </span>
            <button
              className="text-xl"
              type="button"
              aria-label="Previous page"
              disabled
            >
              &#8249;
            </button>
            <button
              className="text-xl"
              type="button"
              aria-label="Next page"
              disabled
            >
              &#8250;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
