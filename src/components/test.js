import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, Clock, RefreshCw } from "lucide-react";

export default function PendingDeliveryList() {
  const [showTimeline, setShowTimeline] = useState(false);
  const pending = [];

  return (
    <div className="p-4 grid grid-cols-12 gap-4 h-full bg-gray-50">
      {/* Left Section - Table */}
      <div className="col-span-12 xl:col-span-9 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-700">Pending Delivery List</h2>
          <Button variant="outline" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
        </div>

        <Card className="rounded-xl shadow-sm border bg-white overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-auto max-h-[65vh] custom-scrollbar">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-2 text-left">DO NO</th>
                    <th className="p-2 text-left">DO DATE</th>
                    <th className="p-2 text-left">CUSTOMER</th>
                    <th className="p-2 text-left">ACCOUNT</th>
                    <th className="p-2 text-left">LPO</th>
                    <th className="p-2 text-right">AMOUNT</th>
                    <th className="p-2 text-left">CUSTOMER_ACC</th>
                    <th className="p-2 text-center">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.length === 0 && (
                    <tr>
                      <td colSpan="8" className="text-center text-gray-500 py-10">
                        No Pending Deliveries
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Button className="w-fit bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-xl shadow-md">
          Create Invoice
        </Button>
      </div>

      {/* Right Section - Timeline Toggle */}
      <div className="col-span-12 xl:col-span-3">
        <Card className="rounded-xl shadow-sm border bg-white h-full">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Timeline
              </h3>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowTimeline(!showTimeline)}
                className="flex items-center gap-1"
              >
                {showTimeline ? (
                  <>
                    Hide <ChevronRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Show <ChevronLeft className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>

            {showTimeline ? (
              <div className="flex-1 border rounded-lg p-3 text-gray-500 text-sm bg-gray-50">
                Timeline details will appear here...
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400 text-sm italic">
                Timeline Hidden
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}