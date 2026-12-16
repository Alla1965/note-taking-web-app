import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import NotesList from "../components/NotesList.jsx";
import NoteEditor from "../components/NoteEditor.jsx";
import NoteActions from "../components/NoteActions.jsx";
import ArchiveIcon from "../components//icons/ArchiveIcon.jsx";
import DeleteIcon from "../components//icons/DeleteIcon.jsx";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient.js";


const NotesPage = ({ mobileTagsMode = false, isSearchMode=false, tags = []}) => {

     const navigate = useNavigate();
     const [noteToArchive, setNoteToArchive] = useState(null);
     const [noteToDelete, setNoteToDelete] = useState(null);
     const { noteId, tag } = useParams();
     const { notes, setNotes, isLoading, loadError, setLoadError, searchQuery, showToast, setSearchQuery } = useOutletContext();
     const allTags = [...new Set(notes.flatMap(note => note.tags ?? []).filter(Boolean))];   
     const activeNotes=notes.filter(note => note.isArchived === false);
     const isEditorOpen = Boolean(noteId);
     const isCreating = noteId === "new";
     const availableTags = [...new Set(notes.flatMap(note => note.tags ?? []))];
     const visibleNotes = tag 
                            ? activeNotes.filter(note => note.tags?.includes(tag))
                            : activeNotes;    
     const normalizedQuery = searchQuery.trim().toLowerCase(); 
                            const searchedNotes = normalizedQuery ? visibleNotes.filter((note) =>
                            note.title?.toLowerCase().includes(normalizedQuery)||
                            note.content?.toLowerCase().includes(normalizedQuery)||
                            note.tags?.some(tag => tag.toLowerCase().includes(normalizedQuery))) 
                              : visibleNotes ;                
     const selectedNote = isCreating
           ? null
           : searchedNotes.find((note) => String(note.id) === String(noteId));

     const displayedNote = noteId ? selectedNote : searchedNotes[0];  

     const emptyMessage = tag ? `No active notes found with the tag "${tag}". This tag is only used by archived notes.` 
                : "You don't have any notes yet. Start a new note to capture your thoughts and ideas.";

     const handleNoteUpdated =(updatedNote)=> {
             setNotes(previousNotes => 
              previousNotes.map(item =>item.id === updatedNote.id ? { ...item, ...updatedNote }:item)) }

     const handleNoteCreated=(savedNote) => {setNotes(previousNotes => [savedNote, ...previousNotes]);
                                             navigate("/notes/"+savedNote.id,{ state:{toast:{message:"Note saved successfully!"}} })
     }
     
     const handleNoteDelete =async (noteId)=> {
           try {const {  data, error } = await  supabase.from("notes").delete().eq("id", noteId).select("id");
                       
                     if (error) { setLoadError(error.message); return; }
                     if(!data ||data.length === 0){return};
                    setNotes(previousNotes => previousNotes.filter(item =>String(item.id) !== String(noteId)  ));
                    setNoteToDelete(null);
                     navigate("/",{ state:{toast:{message:"Note permanently deleted."}} });
                       }
                      
                    catch (error) {console.error("Delete note::", error.message);
                     setLoadError(error.message); }
       }

        const handleNoteArchive =async (noteId)=> {
            
              try {const {  data, error } = await  supabase.from("notes").update({ isArchived: true }).eq("id", noteId).select("id, isArchived");
                    
                     if (error) { setLoadError(error.message); return; }
                    

                    if(!data ||data.length === 0){return}
                   handleNoteUpdated(data[0]);
                   setNoteToArchive(null);
                   showToast("Note archived", "Archived Notes", "/archived");
                       }
             catch (error) {console.error("Archive note:", error.message);
                   setLoadError(error.message); }
       }

         const handleNoteRestore =async (noteId)=> {
            
              try {const {  data, error } = await  supabase.from("notes").update({ isArchived: false}).eq("id", noteId).select("id, isArchived");
                    
                     if (error) { setLoadError(error.message); return; }
                    

                    if(!data ||data.length === 0){return}
                   handleNoteUpdated(data[0]);
                   
                    showToast("Note restored.", "All Notes", "/");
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

       <NotesList notes={searchedNotes}
                  mobileTagsMode={mobileTagsMode}
                  tags={allTags}
                  emptyMessage={emptyMessage}
                  isCreating={isCreating}
                  isSearchMode={isSearchMode}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  className={`${isEditorOpen ? "hidden" : "flex"} lg:flex`}/> 

              {isCreating || displayedNote ? 
       <NoteEditor onDelete={()=> !isCreating && displayedNote && setNoteToDelete(displayedNote.id)}
                   onNoteUpdated={handleNoteUpdated} 
                   onNoteCreated={handleNoteCreated}
                   availableTags={availableTags}
                   onArchive = {()=> !isCreating && displayedNote && setNoteToArchive(displayedNote.id)} 
                   key={isCreating ? "new" : displayedNote?.id}
                   className={`${isEditorOpen ? "flex" : "hidden"} lg:flex`}
                   note={isCreating ? null :displayedNote}
                   isCreating={isCreating} 
                   onRestore={displayedNote ?.isArchived ? () => handleNoteRestore(displayedNote.id)
                                         : undefined}/> 
                  : null }
        {isCreating || displayedNote ?        
      <NoteActions onDelete={()=> !isCreating && displayedNote && setNoteToDelete(displayedNote.id)} 
                   onArchive = {()=> !isCreating && displayedNote && setNoteToArchive(displayedNote.id)} 
                   className="hidden lg:flex lg:col-start-3" 
                   onRestore={displayedNote ?.isArchived ? () => handleNoteRestore(displayedNote.id)
                                         : undefined}/>
                                         : null }
    {noteToArchive !== null && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">  
         <div className="w-full max-w-[440px] rounded-lg bg-app-background p-5 pb-4"> 
           <div className="flex items-start gap-4 pb-5  border-b border-app-surface">
            <div className="flex items-center justify-center w-10 h-10 shrink-0 bg-app-modal-bg
                             rounded-xl">
               <ArchiveIcon className={"w-6 h-6"}/>
            </div>
         
             <div className="">
             <h2 className="text-preset-3 text-app-bright-text">Archive Note </h2>
              <div>
               <p className="text-preset-5 text-app-text mt-2">
                   Are you sure you want to archive this note? 
                   You can find it in the Archived Notes section and restore it anytime.
              </p>
              </div>
             </div> 
           </div>
          

           <div className="flex justify-end gap-3 mt-5">

             <button type="button"
                     className="rounded-lg bg-app-hover-bg px-4 py-3 bg-app-modal-bg"
                     onClick={() => setNoteToArchive(null)}>
              Cancel
            </button>
             
               <button type="button"
                     className="rounded-lg bg-blue-500 text-white px-4 py-3"
                     onClick={() => handleNoteArchive(noteToArchive)}>
              Archive Note
            </button>

           </div>
        </div> 
      </div>
    )}  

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

export default NotesPage;