import {Link, useLocation, useMatch} from "react-router-dom";
import SearchIcon from "./icons/SearchIcon.jsx";
import SettingIcon from "./icons/SettingIcon.jsx";
import { useState, useEffect} from "react";

const Header = ({ className, searchQuery, setSearchQuery, isSearchActive, setIsSearchActive }) => {
  
    const location=useLocation();
    const isSettingsPage =location.pathname.startsWith("/setting");
    const isArchivedPage = location.pathname.startsWith("/archived");
    const tagMatch = useMatch("/tags/:tag");
    const pageTitle =isSearchActive ? <>Showing results for: {searchQuery}</> :isSettingsPage ? "Settings" : isArchivedPage ? "Archived Notes" : tagMatch ? <>Notes Tagged: <span  className="text-app-bright-text"> {tagMatch.params.tag}</span> </>: "All Notes" ;
  
    useEffect(
    () => { setIsSearchActive(false); setSearchQuery("") },
    
    [location.pathname, setSearchQuery]);
  
    return ( 
    <header className={`flex justify-between px-8 py-[26px] 
                        border-b  border-app-border text-app-bright-text ${className}`}>
       <h1 className="text-preset-1 text-app-text-muted-semi flex-1">{pageTitle}</h1>
            <div className="flex gap-4 items-center">

             <div className="flex items-center gap-2 px-4 py-[13px]
                           border border-app-border rounded-lg">
               <SearchIcon className=" w-5 shrink-0 text-app-text-muted" />
               <input  value={searchQuery}
                       onFocus={() =>setIsSearchActive(true)}
                       onChange={(event) => setSearchQuery(event.target.value)}
                       className="flex-1 text-preset-5 min-w-0 
                              bg-transparent outline-none
                               text-app-text placeholder:text-app-text-muted"
                       type="text"
                       placeholder="by title, content, or tags…"/>
             </div> 

      <Link  to="/setting" aria-label="Open settings">
           <SettingIcon className="w-6 text-app-text-muted"/>
       </Link>
          
          </div>
    </header>

    );
};

export default Header;