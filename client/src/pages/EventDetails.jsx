import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, MapPin, Users, ArrowLeft, 
  CheckCircle, Ticket, Info, MessageSquare,
  Sparkles, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await API.get(`/events/${id}`);
        setEvent(data);
        
        if (user) {
          const { data: myRegs } = await API.get('/registrations/my');
          const already = myRegs.some(r => r.eventId._id === id);
          setIsRegistered(already);
        }
      } catch (error) {
        console.error("Error fetching event details", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, user]);

  const handleRegister = async () => {
    if (!user) {
      return navigate('/login');
    }
    setRegistering(true);
    try {
      await API.post(`/registrations/${id}`);
      setIsRegistered(true);
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setSubmittingFeedback(true);
    try {
      await API.post(`/ai/feedback/${id}`, { text: feedback });
      setFeedbackSuccess(true);
      setFeedback('');
      setTimeout(() => setFeedbackSuccess(false), 3000);
    } catch (error) {
      console.error("Feedback failed", error);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
    </div>
  );

  if (!event) return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-bold text-white mb-4">Event not found</h2>
      <button onClick={() => navigate('/')} className="text-primary-400 font-bold underline">Back to home</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">Go Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Content */}
        <div className="lg:col-span-2 space-y-8">
           <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-[40px] overflow-hidden aspect-video shadow-2xl relative"
           >
              <img src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'} alt={event.title} className="w-full h-full object-cover" />
              <div className="absolute top-6 left-6">
                <span className="bg-primary-600/90 backdrop-blur-md text-white text-xs uppercase font-bold px-4 py-2 rounded-full">
                  {event.tags?.[0] || 'Event'}
                </span>
              </div>
           </motion.div>

           <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                {event.title}
              </h1>
              
              <div className="flex flex-wrap gap-6 items-center border-y border-white/10 py-6">
                 <div className="flex items-center gap-3">
                    <div className="bg-primary-500/20 p-2.5 rounded-xl border border-primary-500/20">
                      <Calendar className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Date & Time</p>
                      <p className="text-sm font-bold text-white">{new Date(event.date).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className="bg-primary-500/20 p-2.5 rounded-xl border border-primary-500/20">
                      <MapPin className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Location</p>
                      <p className="text-sm font-bold text-white">{event.location}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className="bg-primary-500/20 p-2.5 rounded-xl border border-primary-500/20">
                      <Users className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Capacity</p>
                      <p className="text-sm font-bold text-white">{event.capacity} total seats</p>
                    </div>
                 </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                   <Info className="w-5 h-5 text-primary-500" />
                   About the Event
                </h3>
                <p className="text-gray-400 leading-relaxed text-lg whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>
              
              {/* Event Tags */}
              <div className="flex flex-wrap gap-2 pt-4">
                 {event.tags.map(tag => (
                   <span key={tag} className="bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-sm text-gray-400 font-medium">
                     #{tag}
                   </span>
                 ))}
              </div>
           </div>
        </div>

        {/* Right: Actions Side */}
        <div className="space-y-6">
           <div className="glass p-8 rounded-[40px] sticky top-32 border-2 border-white/5">
              {!isRegistered ? (
                 <>
                    <div className="mb-6 text-center">
                       <p className="text-gray-400 mb-1">Entry Fee</p>
                       <p className="text-4xl font-black text-white">Free</p>
                    </div>
                    <button 
                      onClick={handleRegister}
                      disabled={registering}
                      className="w-full bg-primary-600 hover:bg-primary-500 disabled:bg-primary-800 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-primary-900/40 text-lg"
                    >
                      {registering ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Ticket className="w-6 h-6" />
                          <span>Register Now</span>
                        </>
                      )}
                    </button>
                    <p className="text-[10px] text-center text-gray-500 mt-4 uppercase tracking-tighter">Instant QR Code will be issued upon registration</p>
                 </>
              ) : (
                <div className="text-center space-y-6">
                   <div className="bg-green-500/10 border border-green-500/20 p-6 rounded-3xl">
                      <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                      <h3 className="text-xl font-bold text-white">You're Registered!</h3>
                      <p className="text-sm text-gray-400 mt-1">Visit your dashboard to view your QR entry ticket.</p>
                   </div>
                   <button 
                    onClick={() => navigate('/dashboard')}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-2xl transition-all border border-white/10"
                   >
                     View Ticket
                   </button>
                </div>
              )}
           </div>

           {/* Feedback Section (Only for registered) */}
           {isRegistered && (
              <div className="glass p-8 rounded-[40px] border border-white/5">
                 <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-primary-400" />
                    <h3 className="font-bold text-white">AI Feedback</h3>
                 </div>
                 <p className="text-xs text-gray-400 mb-4">Tell us what you think! Our AI analyzes feedback to improve future events.</p>
                 
                 <AnimatePresence>
                    {feedbackSuccess ? (
                       <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="bg-green-500/20 border border-green-500/30 text-green-400 p-4 rounded-2xl text-center text-sm font-medium"
                       >
                         Thank you for your feedback! It was analyzed.
                       </motion.div>
                    ) : (
                      <form onSubmit={handleFeedback} className="space-y-3">
                         <textarea 
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
                          placeholder="Your honest thoughts..."
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                         ></textarea>
                         <button 
                          disabled={submittingFeedback}
                          className="w-full bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
                         >
                           {submittingFeedback ? 'Analyzing...' : (
                             <>
                               <Send className="w-4 h-4" />
                               <span>Submit Feedback</span>
                             </>
                           )}
                         </button>
                      </form>
                    )}
                 </AnimatePresence>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
