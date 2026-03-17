// src/components/auth/AuthLayout.js (Final Code: Two-Column Layout + Gradient)

import React from 'react';
import { cn } from "../../lib/utils";
import { FaHome } from 'react-icons/fa'; // Icon sathi

const AuthLayout = ({ children }) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
            <div className="flex w-full max-w-6xl overflow-hidden rounded-xl shadow-2xl">

                {/* LEFT COLUMN – Sidebar with gradient */}
                <div className={cn(
                    "hidden lg:flex lg:w-1/2 p-12 items-center justify-center text-white relative",
                    "bg-gradient-to-br from-sidebar-dark to-sidebar-accent"
                )}>
                    {/* Decorative radial fade */}
                    <div className="absolute inset-0 opacity-10 bg-white/10 [mask-image:radial-gradient(ellipse_at_center,white,transparent)]"></div>

                    <div className="z-10 max-w-sm text-center">
                        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight tracking-tight text-white">
                            Find Your Perfect Student Accommodation
                        </h1>
                        <p className="text-green-200 text-lg mb-10">
                            The simplest way to discover rooms and mess services near your university.
                        </p>

                        <div className="mx-auto w-4/5 p-8 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-xl flex items-center justify-center aspect-video">
                            <FaHome size={60} className="text-white/80" />
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN – Login/Register Form */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 bg-white">
                    <div className="w-full max-w-2xl px-8 py-10">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;