import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBuilding, FaPhone, FaEnvelope, FaUsers } from 'react-icons/fa';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

const ScrollLink = ({ to, children, className }) => {
  const navigate = useNavigate();
  const handleClick = (e) => {
    e.preventDefault();
    window.scrollTo(0, 0);
    navigate(to);
  };
  return (
    <a href={to} onClick={handleClick} className={className}>
      {children}
    </a>
  );
};

const Footer = () => {
  return (
    <footer className="bg-[#1A3C34] text-white pt-8 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <FaBuilding className="mr-2" />
              Dorm & Dish
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Your trusted platform for finding perfect accommodation and meals near campus.
              100% verified listings and transparent pricing.
            </p>
            <div className="flex space-x-4">
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5D8C68] transition-colors cursor-pointer"
              >
                <FaPhone className="text-sm" />
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5D8C68] transition-colors cursor-pointer"
              >
                <FaEnvelope className="text-sm" />
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5D8C68] transition-colors cursor-pointer"
              >
                <FaUsers className="text-sm" />
              </motion.div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><ScrollLink to="/rooms" className="text-gray-400 hover:text-white transition-colors">Find Rooms</ScrollLink></li>
              <li><ScrollLink to="/mess" className="text-gray-400 hover:text-white transition-colors">Find Tiffin</ScrollLink></li>
              <li><Link to="/dashboard/create-room" className="text-gray-400 hover:text-white transition-colors">List Your Property</Link></li>
              <li><Link to="/dashboard/create-mess" className="text-gray-400 hover:text-white transition-colors">Register Mess</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><Link to="/help" className="text-gray-400 hover:text-white transition-colors">Help Center</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/safety" className="text-gray-400 hover:text-white transition-colors">Safety Guidelines</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold mb-4">Stay Updated</h4>
            <p className="text-gray-400 text-sm mb-4">
              Get notified about new listings and offers
            </p>
            <div className="flex">
              <Input
                type="email"
                placeholder="Your email"
                className="flex-1 px-4 py-2 rounded-l-lg bg-white/10 border-0 text-white placeholder-gray-400 focus:ring-[#5D8C68]"
              />
              <Button className="bg-[#5D8C68] hover:bg-[#4A6F57] rounded-l-none rounded-r-lg px-4">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 pt-2 text-center">
          <div className="text-gray-400 text-sm">
            © {new Date().getFullYear()} Dorm & Dish. All rights reserved.
          </div>
          <div className="text-gray-500 text-xs mt-2">
            Made with ❤️ for students
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;