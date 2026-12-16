import {Link, useOutletContext} from "react-router-dom";
import {useTheme} from "../contex/ThemeContext.jsx";
import MobileNavigation from "../../src/components/MobileNavigation.jsx";
import NotesList from "../components/NotesList.jsx";
import NotesPage from "./NotesPage.jsx";
import {useEffect } from "react";


const SearchPage= () => {
   const { theme  } = useTheme();
  const { notes, searchQuery, setSearchQuery } = useOutletContext();
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchedNotes = normalizedQuery ? notes.filter((note) => 
                        note.isArchived === false && 
                        (note.title?.toLowerCase().includes(normalizedQuery) || 
                        note.content?.toLowerCase().includes(normalizedQuery) || 
                        note.tags?.some(tag => 
                        tag.toLowerCase().includes(normalizedQuery)))) : [];
   const archivedNotes = notes.filter((note) => 
                        note.isArchived === true ) ;  
   const searchedArchivedNotes = normalizedQuery ?  archivedNotes.filter((note) => 
                         (note.title?.toLowerCase().includes(normalizedQuery) || 
                        note.content?.toLowerCase().includes(normalizedQuery) || 
                        note.tags?.some(tag => 
                        tag.toLowerCase().includes(normalizedQuery)))): archivedNotes;               

        useEffect(() => { 
          return  () => {setSearchQuery("")}      
        }, [setSearchQuery]);  

  return (
  <NotesPage notes={searchedNotes}
             isSearchMode={true}
             searchQuery={searchQuery}
             setSearchQuery={setSearchQuery}
             emptyMessage="No notes found."
     />
   
  )
  
}
export default SearchPage ;