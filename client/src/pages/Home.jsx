import React, { useState, useEffect } from 'react';
import API from '../services/api';
import EventCard from '../components/events/EventCard';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, Sparkles, TrendingUp, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventsRes = await API.get('/events');
        setEvents(eventsRes.data);

        if (user) {
          try {
            const recsRes = await API.get('/ai/recommendations');
            setRecommendedEvents(recsRes.data);
          } catch (err) {
            console.error("Failed to fetch recommendations", err);
          }
        }
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          event.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filter === 'All') return matchesSearch;
    
    const eventDate = new Date(event.date);
    const today = new Date();
    
    if (filter === 'Upcoming') return matchesSearch && eventDate > today;
    if (filter === 'Past') return matchesSearch && eventDate < today;
    
    return matchesSearch;
  });

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center rounded-[40px] overflow-hidden -mt-4">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/90 to-blue-900/80 z-10"></div>
        <img 
          src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
          alt="Campus Events"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 text-center px-6 max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-black text-white mb-6 leading-tight tracking-tight"
          >
            Discover Amazing <br /><span className="text-primary-400">Campus Events</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-300 mb-8"
          >
            Join the most vibrant student community. Manage, register, and experience college life like never before.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto"
          >
            <div className="flex-grow relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary-400 transition-colors" />
              <input 
                type="text"
                placeholder="Search by title or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl py-4 pl-12 pr-6 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all font-medium"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* AI Recommendations */}
      {user && recommendedEvents.length > 0 && (
        <section className="animate-in fade-in duration-700">
           <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="bg-primary-500/20 p-2 rounded-xl border border-primary-500/30">
                  <Sparkles className="w-6 h-6 text-primary-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Recommended for You</h2>
                  <p className="text-sm text-gray-400">AI-picked based on your interests</p>
                </div>
              </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedEvents.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
           </div>
        </section>
      )}

      {/* Browse Events */}
      <section className="pt-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div className="flex items-center gap-3">
            <div className="bg-white/5 p-2 rounded-xl border border-white/10">
              <Calendar className="w-6 h-6 text-primary-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">Browse All Events</h2>
          </div>

          <div className="flex items-center gap-2 p-1.5 bg-white/5 border border-white/10 rounded-2xl">
              {['All', 'Upcoming', 'Past'].map(item => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${filter === item ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  {item}
                </button>
              ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400 animate-pulse">Fetching events...</p>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <EventCard event={event} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 glass rounded-[40px] border-dashed border-2 border-white/10">
            <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4 opacity-20" />
            <h3 className="text-xl font-bold text-gray-400 mb-2">No matching events found</h3>
            <p className="text-gray-500">Try adjusting your search filters</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
