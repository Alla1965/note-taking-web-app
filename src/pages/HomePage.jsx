import {useTheme} from "../contex/ThemeContext.jsx"
import {Link, Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Header from "../components/Header.jsx";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient.js";
import CheckmarkIcon from "../components/icons/CheckmarkIcon.jsx"
import CrossIcon from "../components/icons/CrossIcon.jsx";

const HomePage = () => {

    const {resolvedTheme,fontTheme,} = useTheme();
    const location = useLocation();
    const [notes, setNotes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");  
    const [searchQuery, setSearchQuery] = useState("");
    const [toast, setToast] = useState(null);
    const [isSearchActive, setIsSearchActive] = useState(false);

     useEffect(() => { 
       const loadNotes = async () => {
          try {const { data, error } = await  supabase.from("notes").select("*");
            if (error) { setLoadError(error.message); return; }
              setNotes(data);
               }
              catch (error) {console.error("Load notes:", error.message);
               setLoadError(error.message); }
                 
             finally {setIsLoading(false)}
             };
        loadNotes();          
     }, []);
     
      useEffect(() => { 

       setToast( location.state?.toast ?? null);
      
     }, [location]);

    const showToast = (message, actionText, to) => {
           setToast({ message, actionText, to });}
    const resetSearch = ()=> {setSearchQuery("");
                              setIsSearchActive(false)
    }



  return (
    <div data-theme={resolvedTheme}
         data-font-theme={fontTheme}
         className="flex flex-col h-screen  bg-app-background text-app-text
                    lg:grid lg:overflow-hidden
                    lg:grid-cols-[272px_minmax(0,1fr)]
                    lg:grid-rows-[81px_minmax(0,1fr)]
                    w-full">
       
       {/* Боковая панель SideBar */}

       <Sidebar onResetSearch={resetSearch}
                notes={notes}
                className="hidden lg:flex lg:col-start-1 lg:row-start-1 lg:row-end-3" /> 
       <Header isSearchActive={isSearchActive} 
               setIsSearchActive={setIsSearchActive}
               searchQuery={searchQuery} 
               setSearchQuery={setSearchQuery}
               className="hidden lg:flex lg:col-start-2 lg:col-end-3
                          lg:row-start-1 "/> 
     
      <div className="lg:col-start-2 lg:col-end-3 lg:row-start-2
                      w-full h-full min-w-0 min-h-0
                      overflow-hidden">
      <Outlet context={{notes, setNotes, isLoading, loadError,
                        setLoadError, searchQuery, setSearchQuery, showToast, toast, setToast}} />
      </div>
    {toast && (
       <div className="fixed bottom-20 right-4 w-[274px] z-50 flex items-center
                       text-preset-6 gap-3 rounded-lg border border-app-border bg-app-background 
                       p-2 shadow-lg 
                       md:bottom-[106px] md:right-8
                       lg:bottom-16
                        lg:right-16 lg:w-[390px]
                       "> 
                       <CheckmarkIcon />
                       {toast.message}
        <Link className="ml-auto underline underline-offset-4"
             to={toast.to} 
              onClick={() => setToast(null)}>
                {toast.actionText}
        </Link>
        <button type="button"
                onClick={() => setToast(null)}
                aria-label="Закрыть уведомление"
                className="">
          <CrossIcon className="w-4 h-4" />
        </button>
        
        </div>
        )}
    </div>
     
  ); 
};
export default HomePage;