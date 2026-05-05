import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { 
  Plus, Users, Edit3, Trash2, Camera, 
  X, Check, AlertCircle, BarChart3, 
  Calendar, MapPin, Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Html5QrcodeScanner } from 'html5-qrcode';

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showRegModal, setShowRegModal] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [selectedEventRegs, setSelectedEventRegs] = useState([]);
  
  const scannerRef = useRef(null);

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    capacity: '',
    tags: '',
    image: ''
  });

  const fetchEvents = async () => {
    try {
      const { data } = await API.get('/events');
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Handle Event Creation
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const formattedEvent = {
        ...newEvent,
        tags: newEvent.tags.split(',').map(tag => tag.trim()),
        capacity: Number(newEvent.capacity)
      };
      await API.post('/events', formattedEvent);
      setShowCreateModal(false);
      setNewEvent({ title: '', description: '', date: '', location: '', capacity: '', tags: '', image: '' });
      fetchEvents();
    } catch (err) {
      alert("Failed to create event");
    }
  };

  const deleteEvent = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      await API.delete(`/events/${id}`);
      fetchEvents();
    }
  };

  const viewRegistrations = async (event) => {
    try {
      const { data } = await API.get(`/registrations/event/${event._id}`);
      setSelectedEventRegs(data);
      setShowRegModal(event);
    } catch (err) {
      console.error(err);
    }
  };

  // QR Scanner Logic
  useEffect(() => {
    let scanner = null;
    if (showScanner) {
      scanner = new Html5QrcodeScanner("reader", { 
        fps: 10, 
        qrbox: { width: 250, height: 250 } 
      }, false);
      
      scanner.render(async (decodedText) => {
        scanner.clear();
        try {
          const { data } = await API.post('/registrations/scan', { qrToken: decodedText });
          setScanResult({ success: true, message: data.message, user: data.user, event: data.event });
        } catch (err) {
          setScanResult({ success: false, message: err.response?.data?.message || "Invalid QR Code" });
        }
      }, (err) => {
        // console.warn(err);
      });
    }
    return () => {
      if (scanner) {
        scanner.clear().catch(error => console.error("Failed to clear scanner", error));
      }
    };
  }, [showScanner]);

  return (
    <div className="max-w-7xl mx-auto pb-20 px-4">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
           <h1 className="text-4xl font-black text-white mb-2">Admin Dashboard</h1>
           <p className="text-gray-400">Manage campus events, track attendance, and analyze growth</p>
        </div>
        <div className="flex gap-4">
           <button 
            onClick={() => setShowScanner(true)}
            className="flex items-center gap-2 bg-white/5 border border-white/10 hover:border-primary-500/50 hover:bg-primary-500/10 text-primary-400 px-6 py-3 rounded-2xl font-bold transition-all shadow-xl"
           >
             <Camera className="w-5 h-5" />
             <span>Scan QR Entry</span>
           </button>
           <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-primary-900/40"
           >
             <Plus className="w-5 h-5" />
             <span>Create Event</span>
           </button>
        </div>
      </header>

      {/* Analytics Brief */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
         {[
           { label: 'Total Events', value: events.length, icon: Calendar, color: 'text-blue-400' },
           { label: 'Total Registrations', value: '1,240', icon: Users, color: 'text-purple-400' },
           { label: 'Avg Attendance', value: '88%', icon: BarChart3, color: 'text-green-400' }
         ].map((stat, i) => (
           <div key={i} className="glass p-6 rounded-3xl border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 font-medium mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-white">{stat.value}</p>
              </div>
              <div className={`${stat.color} bg-white/5 p-4 rounded-2xl`}>
                <stat.icon className="w-8 h-8" />
              </div>
           </div>
         ))}
      </div>

      {/* Events Table/List */}
      <div className="glass rounded-[40px] overflow-hidden border border-white/5">
         <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Managed Events</h2>
            <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
               <input type="text" placeholder="Search events..." className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-primary-500" />
            </div>
         </div>
         
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-widest">Event Info</th>
                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-widest">Details</th>
                    <th className="px-8 py-5 text-sm font-black text-gray-500 uppercase tracking-widest text-center">Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {loading ? (
                    <tr><td colSpan="3" className="py-20 text-center text-gray-500">Loading events...</td></tr>
                  ) : events.map(event => (
                    <tr key={event._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                      <td className="px-8 py-6">
                         <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 border border-white/10">
                               <img src={event.image} className="w-full h-full object-cover" />
                            </div>
                            <div>
                               <p className="font-bold text-white group-hover:text-primary-400 transition-colors">{event.title}</p>
                               <span className="text-[10px] bg-primary-500/20 text-primary-400 px-2 py-0.5 rounded-full font-black uppercase">{event.tags[0]}</span>
                            </div>
                         </div>
                      </td>
                      <td className="px-8 py-6 space-y-1">
                         <div className="flex items-center gap-2 text-xs text-gray-400">
                           <Calendar className="w-3.5 h-3.5" />
                           <span>{new Date(event.date).toLocaleDateString()}</span>
                         </div>
                         <div className="flex items-center gap-2 text-xs text-gray-400">
                           <MapPin className="w-3.5 h-3.5" />
                           <span>{event.location}</span>
                         </div>
                      </td>
                      <td className="px-8 py-6">
                         <div className="flex items-center justify-center gap-3">
                            <button 
                              onClick={() => viewRegistrations(event)}
                              className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-primary-400 hover:border-primary-500/50 transition-all"
                              title="View Registrations"
                            >
                              <Users className="w-5 h-5" />
                            </button>
                            <button 
                              className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all"
                              title="Edit Event"
                            >
                              <Edit3 className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => deleteEvent(event._id)}
                              className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/50 transition-all"
                              title="Delete Event"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>

      {/* CREATE EVENT MODAL */}
      <AnimatePresence>
         {showCreateModal && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 overflow-y-auto">
              <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setShowCreateModal(false)}></motion.div>
              <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.9}} className="relative glass p-10 rounded-[50px] max-w-2xl w-full border border-white/10 my-10">
                 <h2 className="text-3xl font-black text-white mb-8">Launch New Event</h2>
                 <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Event Title</label>
                      <input type="text" required value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="e.g. Annual Tech Hackathon 2026" />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Date & Time</label>
                      <input type="datetime-local" required value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Location</label>
                      <input type="text" required value={newEvent.location} onChange={e => setNewEvent({...newEvent, location: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Main Auditorium" />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Capacity</label>
                      <input type="number" required value={newEvent.capacity} onChange={e => setNewEvent({...newEvent, capacity: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="100" />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Tags (comma separated)</label>
                      <input type="text" value={newEvent.tags} onChange={e => setNewEvent({...newEvent, tags: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="Tech, Fun, coding" />
                    </div>
                     <div className="md:col-span-2">
                       <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Image URL</label>
                       <input type="text" value={newEvent.image} onChange={e => setNewEvent({...newEvent, image: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="https://..." />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Description</label>
                      <textarea required value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[120px]" placeholder="Tell students what this event is about..."></textarea>
                    </div>
                    <div className="md:col-span-2 pt-4 flex gap-4">
                       <button type="submit" className="flex-grow bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary-900/40">Create Event</button>
                       <button type="button" onClick={() => setShowCreateModal(false)} className="px-8 bg-white/5 border border-white/10 text-gray-400 hover:text-white rounded-2xl font-bold transition-all">Cancel</button>
                    </div>
                 </form>
              </motion.div>
           </div>
         )}
      </AnimatePresence>

      {/* SCANNER MODAL */}
      <AnimatePresence>
         {showScanner && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 blur-none">
              <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/95" onClick={() => setShowScanner(false)}></motion.div>
              <motion.div initial={{opacity:0, scale:0.9, y:20}} animate={{opacity:1, scale:1, y:0}} exit={{opacity:0, scale:0.9, y:20}} className="relative glass p-10 rounded-[50px] max-w-lg w-full border border-white/10 overflow-hidden">
                 <button onClick={() => setShowScanner(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 text-gray-400"><X /></button>
                 
                 <div className="text-center mb-8">
                    <h2 className="text-3xl font-black text-white">Event Entry Scanner</h2>
                    <p className="text-gray-400 mt-2">Position the student's QR code within the frame</p>
                 </div>

                 <div id="reader" className="w-full rounded-3xl overflow-hidden border-4 border-primary-500/50"></div>
                 
                 <AnimatePresence>
                   {scanResult && (
                      <motion.div 
                        initial={{opacity:0, y:20}} 
                        animate={{opacity:1, y:0}} 
                        className={`mt-8 p-6 rounded-[30px] border ${scanResult.success ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}
                      >
                         <div className="flex items-center gap-4">
                            {scanResult.success ? <Check className="w-8 h-8 flex-shrink-0" /> : <AlertCircle className="w-8 h-8 flex-shrink-0" />}
                            <div>
                               <p className="font-black uppercase tracking-widest text-[10px] opacity-60">Scan Result</p>
                               <p className="font-bold text-lg">{scanResult.message}</p>
                               {scanResult.success && (
                                 <p className="text-sm text-white/80 mt-1">
                                   Attendee: {scanResult.user.name} <br />
                                   Event: {scanResult.event.title}
                                 </p>
                               )}
                            </div>
                         </div>
                         <button onClick={() => setScanResult(null)} className="w-full mt-6 py-3 rounded-2xl bg-white/10 text-white font-bold hover:bg-white/20 transition-all">Clear & Next</button>
                      </motion.div>
                   )}
                 </AnimatePresence>
              </motion.div>
           </div>
         )}
      </AnimatePresence>

      {/* REGISTRATIONS MODAL */}
      <AnimatePresence>
         {showRegModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => setShowRegModal(null)}></motion.div>
              <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:20}} className="relative glass p-10 rounded-[50px] max-w-3xl w-full max-h-[80vh] flex flex-col">
                 <div className="flex items-center justify-between mb-8">
                    <div>
                       <h2 className="text-2xl font-black text-white">{showRegModal.title}</h2>
                       <p className="text-sm text-gray-400">{selectedEventRegs.length} total registrations</p>
                    </div>
                    <button onClick={() => setShowRegModal(null)} className="p-3 rounded-2xl hover:bg-white/5 text-gray-400"><X /></button>
                 </div>
                 
                 <div className="flex-grow overflow-y-auto pr-4 space-y-3 custom-scrollbar">
                    {selectedEventRegs.length > 0 ? selectedEventRegs.map((reg, i) => (
                      <div key={i} className="glass py-4 px-6 rounded-2xl flex items-center justify-between border border-white/5">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center font-bold">{reg.userId.name.charAt(0)}</div>
                            <div>
                               <p className="text-white font-bold">{reg.userId.name}</p>
                               <p className="text-xs text-gray-500">{reg.userId.email}</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${reg.attended ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-500'}`}>
                               {reg.attended ? 'Attended' : 'Registered'}
                            </span>
                            <p className="text-[10px] text-gray-600 mt-1">{new Date(reg.registrationDate).toLocaleDateString()}</p>
                         </div>
                      </div>
                    )) : (
                      <div className="text-center py-20 text-gray-600 italic">No registrations for this event yet.</div>
                    )}
                 </div>
              </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
