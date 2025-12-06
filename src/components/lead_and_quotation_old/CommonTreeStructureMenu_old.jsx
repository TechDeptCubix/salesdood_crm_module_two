import React, { useEffect, useState } from "react";
import { motion } from 'motion/react';
import useApi from "../../utils/useApi";

function CommonTreetructure(props) {


    const { rawDataFromAPI, typeOfTree, selectedProjectObject, transferType,clientCompanyId ,roleId, callMenuOfRoleAgain} = props

    console.log("CommonTree", rawDataFromAPI, typeOfTree, selectedProjectObject)

    const [groupedData, setGroupedData] = useState()

    const [filteredResult, setFilteredResult] = useState()

    const [currentSelectedMouleObject, setCurrentSelectedMouleObject] = useState()

    const [selectedMenuToTransfer, setSelectedMenuToTransfer] = useState(null)

    const { data: datapostTransferMenuToRole, loading: loadingpostTransferMenuToRole, error: errorpostTransferMenuToRole, post: postTransferMenuToRole } = useApi()
    const { data: datapostDeleteMenuFromRole, loading: loadingpostDeleteMenuFromRole, error: errorpostDeleteMenuFromRole, post: postDeleteMenuFromRole } = useApi()


    const clickedOnMenuListItem = (menuItemObjectFromClick, subModuleId, moduleId, projectId) => {


        console.log("menuItemObject clickedOn Client", menuItemObjectFromClick, subModuleId, moduleId, projectId)

        let menuItemObject = { ...menuItemObjectFromClick, SUBMODULEID: subModuleId, MODULEID: moduleId, PRODUCTID: projectId }

        let newArray = []

        if (selectedMenuToTransfer) {

            if (selectedMenuToTransfer?.filter((itemFilly) => itemFilly.MENUID == menuItemObject.MENUID)?.length > 0) {

                newArray = selectedMenuToTransfer?.filter((itemFilly) => itemFilly.MENUID != menuItemObject.MENUID)
            } else {
                newArray = [...selectedMenuToTransfer, menuItemObject]
            }

        } else {
            newArray = [menuItemObject]
        }

        setSelectedMenuToTransfer(newArray)
    }


    useEffect(() => {

        if (rawDataFromAPI && selectedProjectObject) {

            console.log("rawDataFromAPI filtering", selectedProjectObject, rawDataFromAPI, rawDataFromAPI?.filter((itemFilly) => itemFilly.PRODUCTID == "SALESDOOD"))


            const grouped = [];



            rawDataFromAPI?.filter((itemFilly) => itemFilly.PRODUCTID == "SALESDOOD").forEach(item => {
                // Find or create module
                let module = grouped.find(m => m.MODULEID === item.MODULEID);
                if (!module) {
                    module = {
                        MODULEID: item.MODULEID,
                        SUBMODULES: []
                    };
                    grouped.push(module);
                }

                // Find or create submodule
                let submodule = module.SUBMODULES.find(sm => sm.SUBMODULEID === item.SUBMODULEID);
                if (!submodule) {
                    submodule = {
                        SUBMODULEID: item.SUBMODULEID,
                        MENUS: []
                    };
                    module.SUBMODULES.push(submodule);
                }

                // Add menu to submodule
                submodule.MENUS.push({
                    MENUID: item.MENUID,
                    MENUNAME: item.MENUNAME,
                    IMAGEPATH: item.IMAGEPATH,
                    ORDER: item.ORDER
                });
            });

            console.log("json after grouping ", JSON.stringify(grouped, null, 2));

            setGroupedData(grouped)

            setFilteredResult(grouped)



            if (groupedData?.length > 0) {
                setCurrentSelectedMouleObject(groupedData[0])
            }


        }

    }, [rawDataFromAPI, selectedProjectObject])

    useEffect(() => {

        console.log("filtered result ", filteredResult)

    }, [filteredResult])


    const addMenuToRole = () => {


        console.log("selectedMenuToTransfer ", selectedMenuToTransfer)

        if (!clientCompanyId) {
            alert("No company selected")
            return
        }

        if (!roleId) {
            alert("No role selected")
            return
        }

        if (!selectedMenuToTransfer) {
            alert("No menu selected")
            return
        }

        const menuItems = selectedMenuToTransfer.map((menu) => ({
            CMPCODE: clientCompanyId,
            COMPID: clientCompanyId,
            ROLEID: roleId,
            PRODUCTID: selectedProjectObject.PRODUCTID,
            MODULEID: menu?.MODULEID,
            SUBMODULEID: menu.SUBMODULEID,
            MENUID: menu.MENUID,
            MENUNAME: menu.MENUNAME,
            MODE: "ENTRY",
            IMAGEPATH: "/images/submodule/icon.png",
            ORDER: menu.ORDER,
        }));


        let serializedData = JSON.stringify(menuItems)

        console.log("menuItems to role", serializedData)




        postTransferMenuToRole('https://cubixweberp.com:213/api/crmmenumainclientrolereg', serializedData, {
            headers: {
                "Content-Type": "application/json",
            },
        })

    }

    const deleteMenusFromRole = () => {


        console.log("selectedMenuToTransfer ", selectedMenuToTransfer)

        if (!clientCompanyId) {
            alert("No company selected")
            return
        }

        if (!roleId) {
            alert("No role selected")
            return
        }

        if (!selectedMenuToTransfer) {
            alert("No menu selected")
            return
        }

        const menuItems = selectedMenuToTransfer.map((menu) => ({
            CMPCODE: clientCompanyId,
            COMPID: clientCompanyId,
            ROLEID: roleId,
            PRODUCTID: "SALESDOOD",
            MODULEID: menu?.MODULEID,
            SUBMODULEID: menu.SUBMODULEID,
            MENUID: menu.MENUID,
            MENUNAME: menu.MENUNAME,
            MODE: "DELETE",
            IMAGEPATH: "/images/submodule/icon.png",
            ORDER: menu.ORDER,
        }));


        let serializedData = JSON.stringify(menuItems)

        console.log("menuItems to delete role", serializedData)




        postDeleteMenuFromRole('https://cubixweberp.com:213/api/crmmenumainclientrolereg', serializedData, {
            headers: {
                "Content-Type": "application/json",
            },
        })

    }

    

    useEffect(() => {

        if (datapostTransferMenuToRole) {
            console.log("datapostTransferMenuToRole")

            if (datapostTransferMenuToRole?.result?.trim()?.toUpperCase() == "SAVED") {
                alert("Transfereed menu to Role")
                callMenuOfRoleAgain()
                
            }
        }
    }, [datapostTransferMenuToRole])


    useEffect(() => {

        if (datapostDeleteMenuFromRole) {
            console.log("datapostDeleteMenuFromRole")

            if (datapostDeleteMenuFromRole?.result?.trim()?.toUpperCase() == "SAVED") {
                alert("Deleted menu to Role")

                callMenuOfRoleAgain()
                setSelectedMenuToTransfer(null)

            }
        }
    }, [datapostDeleteMenuFromRole])

    

    return (
        <div>
            {rawDataFromAPI &&
                <div className='flex' style={{ backgroundColor: "#f7f7f7", height: "300px", marginTop: "10px", borderRadius: "10px", padding: "10px" }}>

                    <div>

                        <h2 style={{ display: "flex", alignItems: "center" }}> <svg className='w-10 me-1' xmlns="http://www.w3.org/2000/svg" class="w-10 h-10 text-gray-700" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M4 3a1 1 0 00-1 1v13h2v-2a1 1 0 011-1h2a1 1 0 011 1v2h2v-2a1 1 0 011-1h2a1 1 0 011 1v2h2V4a1 1 0 00-1-1H4zm3 4a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zM7 9a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2zM7 12a1 1 0 100-2 1 1 0 000 2zm3 0a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
                        </svg>
                            {typeOfTree} {typeOfTree == "Role And Menus" && roleId && <span> - {roleId}</span>}
                        </h2>

                        <div className='flex'>

                            <div style={{ padding: "10px", height: "200px", overflowY: "scroll", width: "20%" }}>
                                <h2 className="text-xl font-semibold mb-4 flex items-center">
                                    <svg
                                        className='me-2'
                                        fill="#1990a7"
                                        height="40px"
                                        width="40px"
                                        version="1.1"
                                        id="Capa_1"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 232.971 232.971"
                                        xmlSpace="preserve"
                                    >
                                        <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                        <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                                        <g id="SVGRepo_iconCarrier">
                                            <path d="M232.971,116.485l-36.937-64h-56.939l-28.278-49H36.935L0,67.485l28.278,49L0,165.485l36.935,64h73.883l28.278-49h56.939 L232.971,116.485z M54.259,33.485h39.234l19.622,34l-19.622,34H54.259l-19.622-34L54.259,33.485z M93.493,199.485H54.259l-19.622-34 l19.622-34h39.234l19.622,34L93.493,199.485z M139.477,150.485l-19.622-34l19.622-34h39.233l19.622,34l-19.622,34H139.477z" />
                                        </g>
                                    </svg>

                                    Module List </h2>
                                <ul className="flex flex-col">
                                    <div>
                                        {filteredResult?.map((item) => (
                                            <li
                                                key={item.MODULEID}
                                                className="flex items-center p-1 w-full mb-4 shadow"
                                                onClick={() => setCurrentSelectedMouleObject(item)}
                                                style={{ padding: "10px", backgroundColor: "#f8f8f8" }}
                                            >

                                                <div>

                                                    <span className="text-xs" style={{ color: "#000000" }}>{item.MODULEID}</span>
                                                </div>

                                            </li>
                                        ))}
                                    </div>

                                </ul>
                            </div>

                            <div style={{ flexGrow: 1, overflow: "scroll", height: "200px", backgroundColor: "#f7f7f7", marginLeft: "10px", padding: "10px" }}>

                                <h2 className='p-2'>{currentSelectedMouleObject?.MODULEID}</h2>


                                {transferType && transferType == "transfer_menu_role" && <button className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 px-4 rounded shadow-md transition duration-300 flex items-center" onClick={() => addMenuToRole()}>Transfer Menu To {roleId ? roleId : ""} Role 
                                    <svg style={{ marginLeft: "10px" }} width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff">
                                        <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                                        <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                                        <g id="SVGRepo_iconCarrier">
                                            <path d="M2 10H14V6.43484C14 6.26397 14.2004 6.17179 14.3302 6.28299L21 12L14.3302 17.717C14.2004 17.8282 14 17.736 14 17.5652V14H2" stroke="#ffffff" stroke-width="2" />
                                        </g>
                                    </svg>

                                </button>}

                                {selectedMenuToTransfer && selectedMenuToTransfer.length> 0 &&
                                      <button onClick={() => deleteMenusFromRole()} className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-900 disabled:opacity-50">Delete</button>
                                }


                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ">
                                    {filteredResult?.filter((itemFilly) => itemFilly.MODULEID == currentSelectedMouleObject?.MODULEID)[0]?.SUBMODULES && filteredResult?.filter((itemFilly) => itemFilly.MODULEID == currentSelectedMouleObject?.MODULEID)[0]?.SUBMODULES?.map((submodule, index) => (
                                        <motion.div
                                            key={submodule.title}
                                            initial={{ opacity: 0, y: 30 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.5, delay: index * 0.1 }}
                                        >
                                            <div className="group hover:shadow-lg transition-all duration-300 border-border/50 bg-card/50 backdrop-blur-sm p-4">
                                                <div className="pb-3">

                                                    <div className="flex items-center ">
                                                        {/* <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${submodule.color} flex items-center justify-center`}> */}
                                                        {/* <submodule.icon className="w-6 h-6 text-white" /> */}
                                                        {/* {submodule.sub_module_logo ? <img src={submodule.sub_module_logo} /> : <img src={ic_no_logo} />} */}
                                                        {/* </div> */}

                                                        <h5 style={{ fontWeight: "600" }} className="text-lg">{submodule?.SUBMODULEID}</h5>
                                                    </div>

                                                </div>

                                                {/* {console.log("menu list  home -->++ submodule menus", submodule, groupedModuleSubmoduleMainOfClient?.filter((itemFilly) => itemFilly.MODULEID == currentSelectedMouleObject?.MODULEID)[0].SUBMODULES?.map((submoduleItem) => submoduleItem.MENUS))} */}

                                                <div className="pt-0">
                                                    <div className="space-y-1">

                                                        {submodule.MENUS?.map((submoduleItem, subIndex) => (




                                                            <div onClick={() => clickedOnMenuListItem(submoduleItem, submodule.SUBMODULEID, currentSelectedMouleObject?.MODULEID, selectedProjectObject.PRODUCTID)} key={submoduleItem.MENUID} className="flex items-center">

                                                                {
                                                                    (selectedMenuToTransfer?.filter((itemFilly) => itemFilly.MENUID == submoduleItem.MENUID)?.length > 0) ? <span>
                                                                        <svg
                                                                            width="20px"
                                                                            height="20px"
                                                                            viewBox="0 0 36 36"
                                                                            aria-hidden="true"
                                                                            role="img"
                                                                            className="iconify iconify--twemoji"
                                                                            preserveAspectRatio="xMidYMid meet"
                                                                            fill="#000000"
                                                                        >
                                                                            <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                                                            <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                                                                            <g id="SVGRepo_iconCarrier">
                                                                                <path
                                                                                    fill="#77B255"
                                                                                    d="M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z"
                                                                                ></path>
                                                                                <path
                                                                                    fill="#FFF"
                                                                                    d="M29.28 6.362a2.502 2.502 0 0 0-3.458.736L14.936 23.877l-5.029-4.65a2.5 2.5 0 1 0-3.394 3.671l7.209 6.666c.48.445 1.09.665 1.696.665c.673 0 1.534-.282 2.099-1.139c.332-.506 12.5-19.27 12.5-19.27a2.5 2.5 0 0 0-.737-3.458z"
                                                                                ></path>
                                                                            </g>
                                                                        </svg>
                                                                    </span> : <span>
                                                                        <svg
                                                                            width="20"
                                                                            height="20"
                                                                            fill="#000000"
                                                                            viewBox="0 0 24 24"
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                        >
                                                                            <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                                                                            <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                                                                            <g id="SVGRepo_iconCarrier">
                                                                                <path d="M22,2H4A1,1,0,0,0,3,3V21a1,1,0,0,0,1,1H22a1,1,0,0,0,1-1V3A1,1,0,0,0,22,2ZM21,20H5V4H21Z"></path>
                                                                            </g>
                                                                        </svg>



                                                                    </span>
                                                                }

                                                                <span className="ms-2 text-sm text-muted-foreground group-hover/item:text-foreground transition-colors">
                                                                    {submoduleItem.MENUID}
                                                                </span>


                                                            </div>




                                                        ))}

                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>



                            </div >
                        </div>

                    </div>
                </div>
            }

        </div>
    )
}

export default CommonTreetructure