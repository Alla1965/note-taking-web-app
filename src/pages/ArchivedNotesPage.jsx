import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import NotesList from "../components/NotesList.jsx";
import NoteEditor from "../components/NoteEditor.jsx";
import NoteActions from "../components/NoteActions.jsx";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import DeleteIcon from "../components//icons/DeleteIcon.jsx";



const ArchivedNotesPage  = () => {

     const { notes, setNotes, isLoading, loadError, setLoadError, searchQuery } = useOutletContext();
     const normalizedQuery = searchQuery.trim().toLowerCase(); 
     const archivedNotes = notes.filter(note => note.isArchived === true);
     const searchedArchivedNotes = normalizedQuery ?  archivedNotes.filter((note) => 
                         (note.title?.toLowerCase().includes(normalizedQuery) || 
                        note.content?.toLowerCase().includes(normalizedQuery) || 
                        note.tags?.some(tag => 
                        tag.toLowerCase().includes(normalizedQuery)))): archivedNotes; 
     const { noteId } = useParams();
     const navigate = useNavigate();
     const isEditorOpen = Boolean(noteId);
     const selectedNote = searchedArchivedNotes.find((note) => String(note.id) === String(noteId));
     const displayedNote = noteId ? selectedNote : searchedArchivedNotes[0]; 

     console.log(normalizedQuery, searchedArchivedNotes, displayedNote)
     const [noteToDelete, setNoteToDelete] = useState(null);


     const handleNoteUpdated =(updatedNote)=> {
             setNotes(previousNotes => 
              previousNotes.map(item =>item.id === updatedNote.id 
               ? { ...item, ...updatedNote }
               :item)) }

     const handleNoteDelete =async (noteId)=> {
        try {const {  data, error } = await  supabase.from("notes").delete().eq("id", noteId).select("id");
                       
            if (error) { setLoadError(error.message); return; }
             if(!data ||data.length === 0){return}
            setNotes(previousNotes => previousNotes.filter(item =>String(item.id) !== String(noteId)  ));
             setNoteToDelete(null);
            navigate("/archived",   { state:{toast:{message:"Note permanently deleted."}} });
          }
        catch (error) {console.error("Delete notes:", error.message);
             setLoadError(error.message); }
       }

          const handleNoteRestore =async (noteId)=> {

              try {const {  data, error } = await  supabase.from("notes").update({ isArchived: false }).eq("id", noteId).select("id, isArchived");
                     
                     if (error) { setLoadError(error.message); return; }
                        if(!data ||data.length === 0){return}
                         handleNoteUpdated(data[0]);
                          navigate("/archived", { state:{toast:{message: "Note restored to active notes.", actionText: "All Notes", to: "/"}} });
                       }
                catch (error) {console.error("Restore note:", error.message);
                     setLoadError(error.message); }
                                                    }

     if (isLoading) {return <p>Loading notes…</p>}
     if (loadError !== "") {return <p>Failed to load notes</p>};


  return (
   <div className="flex  w-full bg-app-background text-app-text
                     lg:grid  
                     lg:grid-cols-[290px_minmax(0,1fr)_258px] 
                     h-full min-h-0 overflow-hidden">

       <NotesList notes={searchedArchivedNotes}
                  isArchiveMode={true}
                  notePath="/archived"
                  className={`${isEditorOpen ? "hidden" : "flex"} lg:flex`}/> 

       {displayedNote ? 
       <NoteEditor onDelete={()=>  displayedNote && setNoteToDelete(displayedNote.id)}
                   onRestore = {()=>  displayedNote && handleNoteRestore(displayedNote.id)}
                   onNoteUpdated={handleNoteUpdated} 
                          key={ displayedNote?.id}
                          className={`${isEditorOpen ? "flex" : "hidden"} lg:flex`}
                          note={displayedNote}
                          isCreating={false} /> 
                  : null }
        {displayedNote ?         
      <NoteActions onDelete={()=> displayedNote && setNoteToDelete(displayedNote.id)} 
                   onRestore = {()=>  displayedNote && handleNoteRestore(displayedNote.id)}
                   className="hidden lg:flex lg:col-start-3" />
                   : null }

       {noteToDelete !== null && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">  
         <div className="w-full max-w-[440px] rounded-lg bg-app-background p-5 pb-4"> 
           <div className="flex items-start gap-4 pb-5  border-b border-app-surface">
            <div className="flex items-center justify-center w-10 h-10 shrink-0 bg-app-modal-bg
                             rounded-xl">
               <DeleteIcon className={"w-6 h-6"}/>
            </div>
         
             <div className="">
             <h2 className="text-preset-3 text-app-bright-text">Delete Note </h2>
              <div>
               <p className="text-preset-5 text-app-text mt-2">
                   Are you sure you want to permanently delete this note? This action cannot be undone.
              </p>
              </div>
             </div> 
           </div>
          

           <div className="flex justify-end gap-3 mt-5">

             <button type="button"
                     className="rounded-lg bg-app-hover-bg px-4 py-3 bg-app-modal-bg"
                     onClick={() => setNoteToDelete(null)}>
              Cancel
            </button>
             
               <button type="button"
                     className="rounded-lg bg-red-500 text-white px-4 py-3"
                     onClick={() => handleNoteDelete(noteToDelete)}>
              Delete Note
            </button>

           </div>
        </div> 
      </div>
    )}  
          
   </div>
     );
};

export default ArchivedNotesPage ;