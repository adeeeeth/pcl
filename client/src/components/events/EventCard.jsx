import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const EventCard = ({ event }) => {
  const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="glass rounded-3xl overflow-hidden flex flex-col h-full group transition-all duration-300 hover:shadow-2xl hover:shadow-primary-500/10"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={event.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} 
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4">
           <span className="bg-primary-600/90 backdrop-blur-md text-white text-[10px] uppercase font-bold px-3 py-1 rounded-full border border-white/20">
             {event.tags?.[0] || 'Event'}
           </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-white mb-3 line-clamp-1 group-hover:text-primary-400 transition-colors">
          {event.title}
        </h3>
        
        <p className="text-gray-400 text-sm mb-6 line-clamp-2 flex-grow">
          {event.description}
        </p>

        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-xs text-gray-300">
            <Calendar className="w-4 h-4 text-primary-500" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-300">
            <MapPin className="w-4 h-4 text-primary-500" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-300">
            <Users className="w-4 h-4 text-primary-500" />
            <span>{event.capacity} seats total</span>
          </div>
        </div>

        <Link 
          to={`/events/${event._id}`}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-semibold group-hover:bg-primary-600 group-hover:border-primary-500 transition-all"
        >
          <span>View Details</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
};

export default EventCard;
