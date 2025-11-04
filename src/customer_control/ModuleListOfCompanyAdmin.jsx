import React, { use, useEffect, useState } from 'react';
import MenuListSelection from './MenuListSelection';
import ic_bondtime from "../img/ic_bondtime_logo.png"
import ic_salesdood from "../img/ic_salesdood_logo.png"
import useApi from "../utils/useApi";
import "../css/ModuleListOfCompany.css"




const ModuleListOfCompanyAdmin = (props) => {

  const [showModuleListTemplate, setShowModuleListTemplate] = useState(false)

  const [showAllotedModuleDetails, setShowAllotedModuleDetails] = useState(false)

  const [selectedModuleInATemplateCompany, setSelectedModuleInATemplateCompany] = useState(null)
  const [selectTemplateCompany, setSelectTemplateCompany] = useState(null)
  const [selecteSubmoduleList, setSelecteSubmoduleList] = useState(null)


  const { data: datagetCloneModuleToACompany, error: errorgetCloneModuleToACompany, loading: loadinggetCloneModuleToACompany, get: getCloneModuleToACompany } = useApi()

  const { data: datagetMenuListInAModule, error: errorgetMenuListInAModule, loading: loadinggetMenuListInAModule, get: getMenuListInAModule } = useApi()
  const { data: datagetMenuListInAModuleInACompany, error: errorgetMenuListInAModuleInACompany, loading: loadinggetMenuListInAModuleInACompany, get: getMenuListInAModuleInACompany } = useApi()

  const { data: datagetTemplateOfAModule, error: errorgetTemplateOfAModule, loading: loadinggetTemplateOfAModule, get: getTemplateOfAModule } = useApi()
  const { data: dataAddSubmodulesToCompany, error: errorAddSubmodulesToCompany, loading: loadingAddSubmodulesToCompany, post: postAddSubmodulesToCompany } = useApi()
  const { data: dataAllotModulesToCompany, error: errorAllotModulesToCompany, loading: loadingAllotModulesToCompany, post: postAllotModulesToCompany } = useApi()
  const { data: dataRemoveModulesOfACompany, error: errorRemoveModulesOfACompany, loading: loadingRemoveModulesOfACompany, post: postRemoveModulesOfACompany } = useApi()
  const [showAllModulesOfCubix, setShowAllModulesOfCubix] = useState(false)
  const { company_details } = props
  const { data, loading, error, get } = useApi()
  const { data: dataProductsAlloted, loading: loadingProductsAlloted, error: errorProductsAlloted, get: getProductsAlloted } = useApi()
  const { data: dataRemoveAlloted, loading: loadingRemoveAlloted, error: errorRemoveAlloted, post: postRemoveAlloted } = useApi()

  const { data: dataSubModulesInAModule, loading: loadingSubModulesInAModule, error: errorSubModulesInAModule, get: getSubmoduleList } = useApi()
  const { data: dataSubModulesListInACompany, loading: loadingSubModulesListInACompany, error: errorSubModulesListInACompany, get: getSubmoduleListInACompany } = useApi()


  useEffect(() => {

    console.log("selecteSubmoduleList selectTemplateCompany datagetTemplateOfAModule selectedModuleInATemplateCompany", selecteSubmoduleList, selectTemplateCompany, datagetTemplateOfAModule, selectedModuleInATemplateCompany)

    if (datagetTemplateOfAModule) {
      console.log("res",
        datagetTemplateOfAModule?.findIndex((item) => item.COMPID == selectTemplateCompany)
      )
    }
  }, [selecteSubmoduleList, datagetTemplateOfAModule, selectedModuleInATemplateCompany])


  useEffect(() => {

    getSubModulesInAModule(selectedItem)
  }, [selectTemplateCompany])


  useEffect(() => {

    if (datagetCloneModuleToACompany) {
      if (datagetCloneModuleToACompany[0].Column1?.trim()?.toUpperCase() == "SAVED") {
        alert("Successfully Cloned Module")

        let apiUrl = `https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${company_details?.COMPID}/SUBMODULES/${selectedItem.MODULEID}`

        console.log("apiUrl after clone ", apiUrl)
        getSubmoduleListInACompany(apiUrl)
      }

    }

  }, [datagetCloneModuleToACompany])

  useEffect(() => {

    getMenuListInAModule(`https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${selectTemplateCompany}/MAINMENU/${selectedModuleInATemplateCompany}`)

  }, [selectedModuleInATemplateCompany])


  const clickedOnCheckMarkSubModule = (selectedSubModule) => {

    console.log("selectedSubModule ", selectedSubModule)

    getMenuListInAModuleInACompany(`https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${company_details.COMPID}/MAINMENU/${selectedSubModule?.SUBMODULEID}`)


    if (selecteSubmoduleList?.findIndex((itemParent) => itemParent?.SUBMODULEID == selectedSubModule?.SUBMODULEID) >= 0) {

      setSelecteSubmoduleList(selecteSubmoduleList?.filter((item) => item.SUBMODULEID != selectedSubModule?.SUBMODULEID))
    } else {
      if (selecteSubmoduleList) {
        setSelecteSubmoduleList([...selecteSubmoduleList, selectedSubModule])
      } else {
        setSelecteSubmoduleList([selectedSubModule])
      }
    }



  }

  const callProductsAlloted = () => {
    getProductsAlloted(`https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${company_details?.COMPID}/MODULES/-`)
  }

  useEffect(() => {
    console.log("dataAddSubmodulesToCompany ", dataAddSubmodulesToCompany)
    if (dataAddSubmodulesToCompany?.result?.trim().toUpperCase() == "SAVED") {
      alert("Edited SubModule")
      callProductsAlloted()
      getSubModulesInAModule(selectedItem)
    }
  }, [dataAddSubmodulesToCompany])


  useEffect(() => {
    console.log("dataRemoveModulesOfACompany ", dataRemoveModulesOfACompany)
    if (dataRemoveModulesOfACompany?.result?.trim().toUpperCase() == "SAVED") {
      alert("Removed Module")
      callProductsAlloted()
    }
  }, [dataRemoveModulesOfACompany])


  useEffect(() => {
    console.log("dataAllotModulesToCompany ", dataAllotModulesToCompany)
    if (dataAllotModulesToCompany?.result?.trim().toUpperCase() == "SAVED") {
      alert("Alloted Module")
      callProductsAlloted()


    }
  }, [dataAllotModulesToCompany])




  useEffect(() => {

    get(`https://cubixweberp.com:213/api/CpaysCount/CUBOT/MODULELIST/-/-`)

    callProductsAlloted()


  }, [])
  const { setShowAddNewModule } = props

  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {

    if (selectedItem) {

      getSubModulesInAModule(selectedItem)
      setShowAllotedModuleDetails(true)

    }

  }, [selectedItem])

  const getMenuInACompany = () => {
    let companyControlList = "https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/-/COMPANYLIST/control-company"
    let apiUrl = "https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/CUBIX/MAINMENU/SALES"
  }


  const getSubModulesInAModule = (selectedItemFromClick) => {
    console.log("getSubModulesInAModule ", `https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${selectTemplateCompany}/SUBMODULES/${selectedItemFromClick?.MODULEID}`)
    getSubmoduleList(`https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${selectTemplateCompany}/SUBMODULES/${selectedItemFromClick?.MODULEID}`)
    getSubmoduleListInACompany(`https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${company_details?.COMPID}/SUBMODULES/${selectedItemFromClick?.MODULEID}`)



  }



  const allotModulesToCompany = (moduleIdFromClick) => {
    let newArray = [
      {
        CMPCODE: "CUBOT",
        COMPID: company_details.COMPID,
        MODULEID: moduleIdFromClick,
        IMAGEPATH: "",
        MODE: "ENTRY"
      }
    ]

    let serializedData = JSON.stringify(newArray)



    postAllotModulesToCompany('https://cubixweberp.com:213/api/CRMModuleClientReg', serializedData, {
      headers: {
        "Content-Type": "application/json",
      },
    })
  }



  const removeModulesOfACompany = (moduleIdFromClick) => {
    let newArray = [
      {
        CMPCODE: "CUBOT",
        COMPID: company_details.COMPID,
        MODULEID: moduleIdFromClick,
        IMAGEPATH: "",
        MODE: "DELETE"
      }
    ]

    let serializedData = JSON.stringify(newArray)



    postRemoveModulesOfACompany('https://cubixweberp.com:213/api/CRMModuleClientReg', serializedData, {
      headers: {
        "Content-Type": "application/json",
      },
    })
  }

  const addSubModulesToCompany = (submoduleList) => {

    let submoduleListEdited = submoduleList?.map((item) => {
      return {
        CMPCODE: "CUBOT",
        COMPID: company_details.COMPID,
        MODULEID: item.MODULEID,
        SUBMODULEID: item.SUBMODULEID,
        SUBMODULENAME: item.SUBMODULENAME,
        MODE: "ENTRY",
        IMAGEPATH: "/images/submodule/icon.png",
        ORDER: item.ORDER
      }
    })

    let serialized = JSON.stringify(submoduleListEdited)

    console.log("submoduleListEdited", submoduleListEdited)

    postAddSubmodulesToCompany('https://cubixweberp.com:213/api/CRMSubModuleClientReg', serialized, {
      headers: {
        "Content-Type": "application/json",
      },
    })

  }

  const addMenuToCompany = (subMenuList) => {

    let subMenuListEdited = subMenuList?.map((item) => {
      return {
        CMPCODE: "CUBOT",
        COMPID: company_details.COMPID,
        SUBMODULEID: item.SUBMODULEID,
        MENUID: item.MENUID,
        MENUNAME: item.MENUNAME,
        MODE: "ENTRY",
        IMAGEPATH: "/images/submodule/icon.png",
        ORDER: item.ORDER
      }
    })

    let serialized = JSON.stringify(subMenuListEdited)

    console.log("subMenuListEdited", subMenuListEdited)

    postAddSubmodulesToCompany('https://cubixweberp.com:213/api/CRMMenuMainClientReg', serialized, {
      headers: {
        "Content-Type": "application/json",
      },
    })

  }



  const removeSubModulesOfACompany = () => {

    console.log("selecteSubmoduleList", selecteSubmoduleList)

    let submoduleListEdited = selecteSubmoduleList?.map((item) => {
      return {
        CMPCODE: "CUBOT",
        COMPID: company_details.COMPID,
        MODULEID: item.MODULEID,
        SUBMODULEID: item.SUBMODULEID,
        SUBMODULENAME: item.SUBMODULENAME,
        MODE: "DELETE",
        IMAGEPATH: "/images/submodule/icon.png",
        ORDER: item.ORDER
      }
    })

    let serialized = JSON.stringify(submoduleListEdited)

    console.log("submoduleListEdited", submoduleListEdited)

    postAddSubmodulesToCompany('https://cubixweberp.com:213/api/CRMSubModuleClientReg', serialized, {
      headers: {
        "Content-Type": "application/json",
      },
    })
  }

  const callGetTemplateOfAModule = () => {

    if (showModuleListTemplate) {
      setShowModuleListTemplate(false)
    } else {
      setShowModuleListTemplate(true)
      let apiUrl = `https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/-/COMPANYLIST/CONTROL-COMPANY`
      getTemplateOfAModule(apiUrl)
    }



  }


  const cloneModuleToACompany = (templateCompanyId) => {
    let apiUrl = `https://cubixweberp.com:213/api/ClientMenuControl/CUBOT/${company_details?.COMPID}/MENUCLONE/${templateCompanyId}`

    getCloneModuleToACompany(apiUrl)
  }

  return (
    <div className="w-full p-2 bg-white shadow-md rounded-md mt-1">


      <div className="w-full ">



        <button onClick={() => setShowAllModulesOfCubix(prev => !prev)} class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700">
          <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Select Modules
        </button>

        {
          showAllModulesOfCubix ?
            <div className='mt-3'>
              <button className='flex items-center font-bold text-blue-800' onClick={() => setShowAllModulesOfCubix(prev => !prev)} >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Select Modules
              </button>
              <div className='flex w-full mt-2'>
                <div className='w-1/2 shadow p-2'>
                  <ul className="space-y-2 mt-2">
                    {data?.map((item) => (
                      <li key={item.id} className='flex'>
                        <button
                          onClick={() => setSelectedItem(item)}
                          className={`w-full text-left px-4 py-2 rounded-md ${selectedItem?.MODULEID === item.MODULEID
                            ? 'bg-blue-100 text-blue-700 font-semibold'
                            : 'bg-gray-100 rounded hover:bg-gray-300 text-gray-800'
                            }`}
                        >
                          {item.MODULEID}
                        </button>



                        <button onClick={() => allotModulesToCompany(item?.MODULEID)} class="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded hover:bg-green-700">

                          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                          </svg>
                          Allot
                        </button>

                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            </div>

            :
            <div className='flex flex-col relative'>
              <div className='shadow p-2 '>

                {
                  dataProductsAlloted?.length == 0 && !loadingProductsAlloted ? <p>No modules alloted</p>
                    :
                    <div>

                      <div className='flex justify-between mb-4 items-center'>
                        <h4 className='font-bold text-gray-800'>Alloted Modules</h4>

                      </div>

                      <div class="grid grid-cols-1 sm:[grid-template-columns:repeat(auto-fit,minmax(200px,1fr))] gap-4">

                        {
                          dataProductsAlloted?.map((item) => {

                            return (
                              <div className='flex flex-col bg-gray-100' onClick={() => setSelectedItem(item)}>

                                <div style={{ backgroundColor: "#f43f5e", color: "#ffffff", padding: "4px", borderRadius: "4px" }}>
                                  {item.MODULEID}
                                </div>

                                <div className='flex items-center justify-between mt-2  rounded p-2' >

                                  <button

                                    className={`text-left px-4 py-2 rounded-md ${selectedItem?.MODULEID === item.MODULEID
                                      ? 'bg-blue-100 text-blue-700 font-semibold'
                                      : 'hover:bg-gray-100 text-gray-800'
                                      }`}
                                  >
                                    <img style={{ width: "80%", height: "100px", objectFit: "contain" }} src={item.IMAGEPATH} />

                                  </button>

                                  {/* 
                                <button title="remove this module" onClick={() => removeModulesOfACompany(item?.MODULEID)} class="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">

                                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m2 0a2 2 0 00-2-2H9a2 2 0 00-2 2m12 0H5" />
                                  </svg>

                                </button> */}

                                  <div class="w-6 h-6 flex items-center justify-center bg-green-500 rounded-full text-white">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                  </div>
                                </div>



                              </div>

                            )

                          })
                        }
                      </div>

                      {
                        showAllotedModuleDetails &&

                        <div className='shadow bg-white w-full px-4 py-2 absolute top-0 left-0'>
                          <p onClick={() => { setSelectedItem(null); setShowAllotedModuleDetails(prev => !prev) }} className='font-bold text-gray-900 my-4 flex items-center'>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5 mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            {selectedItem.MODULEID}
                          </p>

                          <div className='w-1/2 shadow px-4 py-2'>
                            <button className='bg-blue-100 text-blue-700 font-semibold rounded p-2 flex items-center' onClick={() => callGetTemplateOfAModule()}>Select Module Template
                              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>

                            {
                              showModuleListTemplate &&
                              <div className='mt-2'>{datagetTemplateOfAModule?.map((item) => {
                                return (
                                  <div>
                                    <div className={item.COMPID == selectTemplateCompany ? "bg-blue-500 text-gray-100 p-2 mt-2 flex rounded flex justify-between items-center" : "bg-gray-100 p-2 mt-2 flex rounded flex justify-between items-center"} >

                                      <span className='flex' onClick={() => setSelectTemplateCompany(item.COMPID)}>
                                        <svg className='w-10 me-1' xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-gray-700" viewBox="0 0 20 20" fill="currentColor">
                                          <path fill-rule="evenodd" d="M4 3a1 1 0 00-1 1v13h2v-2a1 1 0 011-1h2a1 1 0 011 1v2h2v-2a1 1 0 011-1h2a1 1 0 011 1v2h2V4a1 1 0 00-1-1H4zm3 4a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zM7 9a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zM7 12a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
                                        </svg>
                                        <span>
                                          {item.COMPNAME}
                                        </span>
                                      </span>

                                      <button onClick={() => cloneModuleToACompany(item.COMPID)} className="ms-1 flex px-3 py-1 text-sm rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                                        </svg>
                                        <span className='ms-1'> Clone</span></button>
                                    </div>

                                    {
                                      item.COMPID == selectTemplateCompany &&

                                      <div className='ms-4'>

                                        {
                                          (dataSubModulesInAModule?.length == 0 && !loadingSubModulesInAModule) ?
                                            <p className='p-2'>No submodule found</p>
                                            :
                                            <p className='font-light text-gray-900 my-4'>Sub Module List</p>
                                        }


                                        {
                                          dataSubModulesInAModule?.map((item) => {
                                            return (
                                              <div className='mt-2 font-bold' onClick={() => setSelectedModuleInATemplateCompany(item.SUBMODULEID)}>

                                                <div className='flex items-center'>
                                                  <div className="me-2 w-5 h-5 flex items-center justify-center border border-gray-300 rounded bg-white hover:bg-gray-100 cursor-pointer">
                                                    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                                                    </svg>
                                                  </div>
                                                  {
                                                    item.SUBMODULENAME
                                                  }
                                                </div>

                                                {item.SUBMODULEID == selectedModuleInATemplateCompany &&
                                                  datagetMenuListInAModule?.map((itemMenuChild) => {
                                                    return (
                                                      <p className='ms-4 bg-gray-100 rounded p-2 mt-2 font-light'>{itemMenuChild.MENUNAME}</p>
                                                    )
                                                  })
                                                }

                                                {/* <button onClick={() => addMenuToCompany(datagetMenuListInAModule)} className='bg-gray-100 text-black-700 font-semibold px-4 py-2 rounded mt-3'>Save</button> */}

                                              </div>
                                            )
                                          })
                                        }

                                      </div>
                                    }


                                  </div>

                                )
                              })}</div>
                            }

                            {/* 
                            {
                              (dataSubModulesInAModule?.length == 0 && loadingSubModulesInAModule == false) ?
                                <p>No submodules found</p>
                                :
                                <button onClick={() => addSubModulesToCompany(dataSubModulesInAModule)} className='bg-gray-100 text-black-700 font-semibold px-4 py-2 rounded mt-3'>Save</button>
                            } */}


                            <h4 className='font-bold mt-8'>Current Submodules of {company_details.COMPNAME} in {selectedItem.MODULEID}</h4>

                            <div className='ms-4 mt-2'>
                              {
                                dataSubModulesListInACompany?.map((item) => {
                                  return (
                                    <div className={selecteSubmoduleList?.findIndex((itemParent) => itemParent?.SUBMODULEID == item?.SUBMODULEID) >= 0 ? "bg-gray-100 p-2 mt-2" : ""} >

                                      <div className='flex items-center'>

                                        {selecteSubmoduleList?.findIndex((itemParent) => itemParent?.SUBMODULEID == item?.SUBMODULEID) >= 0 ? <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <circle cx="12" cy="12" r="9" stroke-width="2" />
                                          <circle cx="12" cy="12" r="5" fill="currentColor" />
                                        </svg>
                                          : <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <circle cx="12" cy="12" r="9" stroke-width="2" />
                                          </svg>
                                        }

                                        <div className='flex ms-2 items-center' onClick={() => clickedOnCheckMarkSubModule(item)}>
                                          <div className="me-2 w-5 h-5 flex items-center justify-center border border-gray-300 rounded bg-white hover:bg-gray-100 cursor-pointer">
                                            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                                            </svg>
                                          </div>
                                          {
                                            item.SUBMODULENAME
                                          }
                                        </div>

                                      </div>

                                      {


                                        selecteSubmoduleList?.findIndex((itemFind) => itemFind.SUBMODULEID == item.SUBMODULEID) >= 0 &&
                                        datagetMenuListInAModuleInACompany?.map((itemMenuChild) => {
                                          return (
                                            <p className='ms-4 bg-gray-100 rounded p-2 mt-2 text-black'>{itemMenuChild.MENUNAME}</p>
                                          )
                                        })

                                      }
                                    </div>
                                  )
                                })
                              }

                              {
                                (dataSubModulesListInACompany?.length == 0 && loadingSubModulesListInACompany == false) ?
                                  <p>No submodules found</p>
                                  :
                                  <button onClick={() => removeSubModulesOfACompany()} className='bg-red-100 text-red-600 font-semibold px-5 py-2 rounded mt-2'>Remove</button>
                              }
                            </div>

                          </div>






                        </div>
                      }

                    </div>
                }



              </div>


            </div>
        }

      </div>




    </div>
  );
};

export default ModuleListOfCompanyAdmin;
