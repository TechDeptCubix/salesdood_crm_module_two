{/* 4. MAIN DASHBOARD AREA WITH INDEPENDENT SCROLL */}
<div
  style={{
    flex: 1,
    overflowY: "auto",
  }}
  className="z-10 relative bg-slate-50/30"
>
  {/* Compact Horizontal Submenu Bar */}
  <div
    className="sticky top-0 bg-white/90 backdrop-blur-md z-20 border-b border-slate-200 shadow-sm"
    style={{ overflowX: "auto", whiteSpace: "nowrap", scrollbarWidth: 'none' }}
  >
    <div className="flex items-center">
      {location.pathname !== "/home" &&
        groupedModuleSubmoduleMain
          ?.filter(
            (item) => item.MODULEID === currentSelectedMouleObject?.MODULEID
          )[0]
          ?.SUBMODULES?.map((submodule) => (
            <div key={submodule.SUBMODULEID} className="flex">
              {currentSubmodules?.map(
                (submoduleItem) =>
                  submoduleItem.SUBMODULEID === submodule.SUBMODULEID &&
                  submoduleItem.MENUS.map((itemMenu) => {
                    const matchedMenu = menu_list.find(
                      (m) =>
                        m.menu_id.trim().toUpperCase() ===
                        itemMenu.MENUID?.trim().toUpperCase()
                    );
                    const isActive =
                      menu_list.find(
                        (m) =>
                          m.url_path.trim().toUpperCase() ===
                          prevRoute.trim().toUpperCase()
                      )?.menu_id === itemMenu.MENUID;

                    return (
                      <div
                        key={itemMenu.MENUID}
                        onClick={() =>
                          matchedMenu
                            ? navigate(matchedMenu.url_path)
                            : alert("No menu found")
                        }
                        className={`
                          relative flex items-center gap-2 px-4 py-2.5 cursor-pointer transition-all duration-200 border-r border-slate-100
                          ${isActive 
                            ? "bg-indigo-50/80" 
                            : "hover:bg-slate-50"
                          }
                        `}
                      >
                        {/* Compact Icon */}
                        <div className={`
                          w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0
                          ${isActive 
                            ? "bg-indigo-600 shadow-sm" 
                            : "bg-slate-100 group-hover:bg-indigo-100"
                          }
                        `}>
                          <img
                            src={matchedMenu?.image || ic_no_logo}
                            className={`w-3 h-3 object-contain ${isActive ? "brightness-0 invert" : "grayscale opacity-70"}`}
                            alt=""
                          />
                        </div>

                        {/* Compact Label */}
                        <span className={`
                          text-[12px] font-bold tracking-tight
                          ${isActive ? "text-indigo-700" : "text-slate-600"}
                        `}>
                          {itemMenu.MENUNAME}
                        </span>

                        {/* Minimal Active Indicator */}
                        {isActive && (
                          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-indigo-600" />
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          ))}
    </div>
  </div>

  {/* Actual Route Content */}
  <div className="relative">
    <Outlet
      context={{
        currentSelectedMouleObject,
        groupedModuleSubmoduleMain,
        loadinggetAllMenuOfThisRole,
      }}
    />
  </div>
</div>