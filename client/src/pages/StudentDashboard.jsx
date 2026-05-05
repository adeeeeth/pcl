import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Ticket, Calendar, MapPin, QrCode, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReg, setSelectedReg] = useState(null);
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    const fetchMyEvents = async () => {
      try {
        const { data } = await API.get('/registrations/my');
        setRegistrations(data);
      } catch (error) {
        console.error("Error fetching registrations", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyEvents();
  }, []);

  const handleShowQr = async (reg) => {
    try {
      const url = await QRCode.toDataURL(reg.qrToken, {
        width: 300,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      });
      setQrUrl(url);
      setSelectedReg(reg);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 px-4">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold text-white mb-2">My Registered Events</h1>
        <p className="text-gray-400">Manage your attendance and view your entry tickets</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
        </div>
      ) : registrations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {registrations.map((reg, index) => (
            <motion.div 
              key={reg._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass p-6 rounded-3xl flex items-center gap-6 border border-white/5 hover:border-primary-500/30 transition-all group"
            >
              <div className="h-24 w-24 rounded-2xl overflow-hidden flex-shrink-0 relative">
                <img 
                  src={reg.eventId.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'} 
                  className="w-full h-full object-cover"
                />
                {reg.attended && (
                  <div className="absolute inset-0 bg-green-500/80 flex items-center justify-center">
                    <span className="text-[10px] text-white font-black uppercase rotate-[-20deg]">Attended</span>
                  </div>
                )}
              </div>
              
              <div className="flex-grow">
                <h3 className="text-lg font-bold text-white group-hover:text-primary-400 transition-colors line-clamp-1">
                  {reg.eventId.title}
                </h3>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar className="w-3.5 h-3.5 text-primary-500" />
                    <span>{new Date(reg.eventId.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <MapPin className="w-3.5 h-3.5 text-primary-500" />
                    <span>{reg.eventId.location}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => handleShowQr(reg)}
                className="bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/10 text-primary-400 hover:text-white transition-all shadow-xl"
              >
                <QrCode className="w-6 h-6" />
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white/5 rounded-[40px] border border-dashed border-white/20">
          <Ticket className="w-16 h-16 text-gray-700 mx-auto mb-4 opacity-30" />
          <h3 className="text-xl font-bold text-gray-500">No registrations yet</h3>
          <p className="text-gray-600 mt-2 mb-6">Explore events and start your college journey!</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-3 rounded-xl font-bold transition-all"
          >
            Find Events
          </button>
        </div>
      )}

      {/* QR Code Modal */}
      <AnimatePresence>
        {selectedReg && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setSelectedReg(null)}
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white p-8 rounded-[40px] max-w-sm w-full shadow-2xl"
            >
              <button 
                onClick={() => setSelectedReg(null)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center pt-4">
                 <div className="mb-4 text-left">
                    <h2 className="text-2xl font-black text-slate-900 leading-tight">{selectedReg.eventId.title}</h2>
                    <p className="text-sm font-semibold text-primary-600 uppercase tracking-widest mt-1">Entry Ticket</p>
                 </div>
                 
                 <div className="bg-slate-50 p-6 rounded-[30px] inline-block border-2 border-slate-100">
                   <img src={qrUrl} alt="Event QR" className="mx-auto" />
                 </div>
                 
                 <div className="mt-8 space-y-4 text-left border-t border-slate-100 pt-6">
                    <div>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Attendee</p>
                      <p className="font-bold text-slate-800">{user.name}</p>
                    </div>
                    <div className="flex justify-between">
                       <div>
                         <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Date</p>
                         <p className="text-sm font-bold text-slate-800">{new Date(selectedReg.eventId.date).toLocaleDateString()}</p>
                       </div>
                       <div className="text-right">
                         <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Status</p>
                         <p className={`text-sm font-black p-0 uppercase ${selectedReg.attended ? 'text-green-600' : 'text-primary-600'}`}>{selectedReg.attended ? 'VERIFIED' : 'ACTIVE'}</p>
                       </div>
                    </div>
                 </div>
                 
                 {!selectedReg.attended && (
                   <p className="mt-6 text-[10px] text-slate-400 italic">Please present this QR code at the event entrance for scanning.</p>
                 )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudentDashboard;
