import React, { useEffect, useState } from "react";
import useApi from "../utils/useApi";
import "../css/VoucherNumberSettingsTab.css";
import { API_PATHS, COMPANY_CODE } from "../utils/constants";

function VoucherNumberSettingsTab() {
  const [is_common_checked, set_is_common_checked] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [currentEditingVoucher, setCurrentEditingVoucher] = useState(null);
  const {
    data: datagetVoucherNumberList,
    loading: loadinggetVoucherNumberList,
    error: errorgetVoucherNumberList,
    get: getVoucherNumberList,
  } = useApi();
  const {
    data: datagetCommonNumber,
    loading: loadinggetCommonNumber,
    error: errorgetCommonNumber,
    get: getCommonNumber,
  } = useApi();
  const {
    data: datapost,
    loading: loadingpost,
    error: errorpost,
    post: post,
  } = useApi();
  console.log(
    "Vouchur number list from vouchur number list api",
    datagetVoucherNumberList,
  );
  useEffect(() => {
    getVoucherNumberList(
      `https://cubixweberp.com:213/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/MAIN/ALL/-/-`,
    );
  }, []);

  useEffect(() => {
    if (searchText?.length > 0) {
      getVoucherNumberList(
        `https://cubixweberp.com:213/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/MAIN/ALL/-/${searchText}`,
      );
    } else {
      getVoucherNumberList(
        `https://cubixweberp.com:213/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/MAIN/ALL/-/-`,
      );
    }
  }, [searchText]);

  const commonButtonClicked = () => {
    set_is_common_checked((prev) => !prev);
  };

  useEffect(() => {
    if (is_common_checked) {
      getCommonNumber(
        `https://cubixweberp.com:213/api/CRMVoucherSettings/${COMPANY_CODE}/VOUCHERNUMBERS/COMMON/ALL/-/-`,
      );
    }
  }, [is_common_checked]);

  useEffect(() => {
    if (datapost) {
      if (datapost?.result?.trim()?.toUpperCase() == "SAVED") {
        alert("Success");
      }
    }
  }, [datapost]);

  useEffect(() => {
    if (datagetCommonNumber) {
      let newObject = { "NEXT NO": datagetCommonNumber[0].NEXT_NO };
      setCurrentEditingVoucher(newObject);
    }
  }, [datagetCommonNumber]);

  const onChangeInputNextNumber = (e) => {
    if (currentEditingVoucher) {
      setCurrentEditingVoucher({
        ...currentEditingVoucher,
        NEXT_NO: e.target.value,
      });
    }
  };

  const updateVoucher = (objectFromClick) => {
    if (is_common_checked) {
      let arrayToSend = datagetCommonNumber?.map((item) => {
        return {
          CmpCode: COMPANY_CODE,
          mod: "M",
          vrtype: item["V.TYPE"],
          vrdesc: item["V.DESCRIPTION"],
          deptno: "COMMON", // now hardcoded get from common api list
          next_vno: currentEditingVoucher.NEXT_NO,
          categ: item.CATEGORY,
          appLevel: item.Approval_Level,
          appEmail: item.Approval_emails,
        };
      });

      console.log("arrayToSend", arrayToSend);

      let arraytoPassStringified = JSON.stringify(arrayToSend);

      post(
        "https://cubixweberp.com:213/api/CRMvouchersettingsReg",
        arraytoPassStringified,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    } else {
      let arrayToSend = [
        {
          CmpCode: COMPANY_CODE,
          mod: "M",
          vrtype: objectFromClick["V.TYPE"],
          vrdesc: objectFromClick["V.DESCRIPTION"],
          deptno: "MAIN", // now hardcoded get from common api list
          next_vno: currentEditingVoucher.NEXT_NO,
          categ: objectFromClick.CATEGORY,
          appLevel: objectFromClick.Approval_Level,
          appEmail: objectFromClick.Approval_emails,
        },
      ];

      console.log("arrayToSend", arrayToSend);

      let arraytoPassStringified = JSON.stringify(arrayToSend);

      post(
        "https://cubixweberp.com:213/api/CRMvouchersettingsReg",
        arraytoPassStringified,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <p>
          DEPTNO : {currentEditingVoucher ? currentEditingVoucher.DEPTNO : "--"}
        </p>

        <div className="flex">
          <button
            onClick={() => commonButtonClicked()}
            className="bg-blue-100 text-blue-700 font-semibold rounded p-2 my-4 flex ms-4"
          >
            {is_common_checked ? (
              <svg
                className="me-1"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="24" height="24" rx="4" fill="#4CAF50" />
                <path
                  d="M17 8L10 15L7 12"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                className="me-1"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="1"
                  y="1"
                  width="22"
                  height="22"
                  rx="4"
                  stroke="#9E9E9E"
                  strokeWidth="2"
                  fill="white"
                />
              </svg>
            )}{" "}
            Common number
          </button>
          <button className="ms-2 bg-blue-100 text-blue-700 font-semibold rounded p-2 my-4">
            Transfer Master
          </button>
        </div>
      </div>

      <div>
        {/* <div className="flex items-center space-x-2">
                    <span className="text-gray-500 font-medium">Vr.Type:</span>
                    <span className="text-gray-900">{currentEditingVoucher ? currentEditingVoucher["V.TYPE"] : "--"}</span>
                </div>
                <div className="flex items-center space-x-2 mt-4">
                    <span className="text-gray-500 font-medium">Vr.Desc:</span>
                    <span className="text-gray-900">{currentEditingVoucher ? currentEditingVoucher["V.DESCRIPTION"] : "--"}</span>
                </div> */}
        {is_common_checked && (
          <div className="flex items-center space-x-2 mt-4">
            <span className="text-gray-500 font-medium">Next Number:</span>

            <input
              onChange={(e) => onChangeInputNextNumber(e)}
              className="border border-gray-300 rounded px-3 py-2"
              value={
                currentEditingVoucher ? currentEditingVoucher.NEXT_NO : "--"
              }
            />
          </div>
        )}

        {/* <div className="flex items-center space-x-2 mt-4">
                    <span className="text-gray-500 font-medium">Approval Level:</span>
                    <span className="text-gray-900">{currentEditingVoucher ? currentEditingVoucher["Approval_Level"] : "--"}</span>
                </div> */}

        {is_common_checked && currentEditingVoucher ? (
          currentEditingVoucher.NEXT_NO != datagetCommonNumber[0].NEXT_NO && (
            <button
              onClick={() => updateVoucher()}
              className="bg-blue-100 text-blue-700 font-semibold rounded p-2 my-4"
            >
              Update
            </button>
          )
        ) : (
          <></>
        )}

        {!is_common_checked && currentEditingVoucher ? (
          currentEditingVoucher.NEXT_NO !=
            datagetVoucherNumberList[0].NEXT_NO && (
            <button
              onClick={() => updateVoucher()}
              className="bg-blue-100 text-blue-700 font-semibold rounded p-2 my-4"
            >
              Update
            </button>
          )
        ) : (
          <></>
        )}
      </div>

      <div className="flex items-center justify-between">
        <h4 className="text-xl mt-6">List</h4>

        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search"
          className="border border-gray-300 rounded px-3 py-2"
        />
      </div>

      <div className="mt-4" style={{ height: "500px", overflowY: "scroll" }}>
        <table
          class="min-w-full divide-y divide-gray-200 border border-gray-300"
          style={{ "border-collapse": "collapse" }}
        >
          <thead>
            <tr
              class="bg-gray-100"
              style={{ position: "sticky", top: "0px", zIndex: 3 }}
            >
              {/* <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                    Code
                                                </th> */}
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                CATEGORY
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                DEPTNO
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                V.TYPE
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                V.DESCRIPTION
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                NEXT NO
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                ACTION
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            {(is_common_checked
              ? datagetCommonNumber
              : datagetVoucherNumberList
            )?.map((item) => {
              return (
                <tr class="hover:bg-gray-50">
                  {/* <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.code}</td> */}
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.CATEGORY}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.DEPTNO}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item["V.TYPE"]}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item["V.DESCRIPTION"]}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {
                      <div>
                        {is_common_checked ? (
                          is_common_checked && currentEditingVoucher ? (
                            currentEditingVoucher["V.DESCRIPTION"] ==
                            item["V.DESCRIPTION"] ? (
                              <div className="flex">
                                <input
                                  value={
                                    currentEditingVoucher
                                      ? currentEditingVoucher.NEXT_NO
                                      : "--"
                                  }
                                  onChange={(e) => onChangeInputNextNumber(e)}
                                  className="border border-gray-300 rounded px-3 py-0"
                                />
                              </div>
                            ) : (
                              <p> {item.NEXT_NO}</p>
                            )
                          ) : (
                            <p> {item.NEXT_NO}</p>
                          )
                        ) : !is_common_checked && currentEditingVoucher ? (
                          <div className="text-right">
                            {currentEditingVoucher["V.DESCRIPTION"] ==
                            item["V.DESCRIPTION"] ? (
                              <input
                                value={
                                  currentEditingVoucher
                                    ? currentEditingVoucher.NEXT_NO
                                    : "--"
                                }
                                onChange={(e) => onChangeInputNextNumber(e)}
                                type="number"
                                className="border border-red-300 rounded px-3 py-0 text-right no-spinner"
                              />
                            ) : (
                              <p> {item.NEXT_NO}</p>
                            )}
                          </div>
                        ) : (
                          <p> {item.NEXT_NO}</p>
                        )}
                      </div>
                    }
                    {/* {item.NEXT_NO} */}
                  </td>
                  <td>
                    <div className="flex">
                      {is_common_checked ? (
                        is_common_checked && currentEditingVoucher ? (
                          currentEditingVoucher.NEXT_NO !=
                            datagetCommonNumber[0].NEXT_NO &&
                          currentEditingVoucher["V.DESCRIPTION"] ==
                            item["V.DESCRIPTION"] && (
                            <div className="flex">
                              <button
                                onClick={() => {
                                  setCurrentEditingVoucher(null);
                                }}
                                className="bg-gray-100 text-gray-700 font-semibold rounded p-0 my-4"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => updateVoucher({})}
                                className="bg-blue-100 text-blue-700 font-semibold rounded p-2 my-4"
                              >
                                Update
                              </button>
                            </div>
                          )
                        ) : (
                          <button
                            onClick={() => setCurrentEditingVoucher(item)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              fontSize: "14px",
                              marginLeft: "10px",
                            }}
                            className="  px-1"
                            class="text-blue-600 hover:text-blue-900"
                          >
                            <svg
                              style={{ marginRight: "4px" }}
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              class="feather feather-edit"
                            >
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                            Edit
                          </button>
                        )
                      ) : !is_common_checked && currentEditingVoucher ? (
                        currentEditingVoucher.NEXT_NO !=
                        datagetVoucherNumberList[0].NEXT_NO ? (
                          currentEditingVoucher.NEXT_NO !=
                            datagetVoucherNumberList[0].NEXT_NO &&
                          currentEditingVoucher["V.DESCRIPTION"] ==
                            item["V.DESCRIPTION"] && (
                            <div>
                              <button
                                onClick={() => {
                                  setCurrentEditingVoucher(null);
                                }}
                                className="bg-gray-100 text-gray-700 font-semibold rounded p-1 my-4"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => updateVoucher(item)}
                                className="ms-2 bg-blue-100 text-blue-700 font-semibold rounded p-1 my-4"
                              >
                                Update
                              </button>
                            </div>
                          )
                        ) : (
                          <div>
                            <button
                              onClick={() => {
                                setCurrentEditingVoucher(null);
                              }}
                              className="bg-gray-100 text-gray-700 font-semibold rounded p-1 my-4"
                            >
                              Cancel
                            </button>
                          </div>
                        )
                      ) : (
                        <button
                          onClick={() => setCurrentEditingVoucher(item)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            fontSize: "14px",
                            marginLeft: "10px",
                          }}
                          className="  px-1"
                          class="text-blue-600 hover:text-blue-900"
                        >
                          <svg
                            style={{ marginRight: "4px" }}
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            class="feather feather-edit"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                          Edit
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default VoucherNumberSettingsTab;
