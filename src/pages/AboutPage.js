import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaBed, FaUtensils, FaUsers, FaBuilding, FaShieldAlt, FaGlobe, FaMobileAlt, FaMapMarkerAlt, FaCloud, FaDatabase, FaGraduationCap, FaLaptopCode, FaUserFriends, FaProjectDiagram } from 'react-icons/fa';
import { Button } from '../components/ui/button';
import Footer from '../components/common/Footer';

const AboutPage = () => {
    const navigate = useNavigate();
    const features = [
        {
            icon: <FaBed className="text-3xl" />,
            title: "Room Search",
            description: "Find verified student accommodation with advanced filtering and location-based search."
        },
        {
            icon: <FaUtensils className="text-3xl" />,
            title: "Mess Services",
            description: "Discover daily tiffin services with menu details and transparent pricing."
        },
        {
            icon: <FaUsers className="text-3xl" />,
            title: "Booking System",
            description: "Secure reservation system with owner approval and payment integration."
        },
        {
            icon: <FaShieldAlt className="text-3xl" />,
            title: "Verified Listings",
            description: "All listings are verified to ensure safety and authenticity for students."
        },
        {
            icon: <FaGlobe className="text-3xl" />,
            title: "Cloud Based",
            description: "Built on AWS cloud infrastructure for scalability and reliability."
        },
        {
            icon: <FaMobileAlt className="text-3xl" />,
            title: "Responsive Design",
            description: "Works seamlessly across desktop, tablet, and mobile devices."
        }
    ];

    const techStack = [
        { name: "React", icon: <FaGlobe className="text-2xl" />, color: "bg-blue-100 text-blue-600" },
        { name: "AWS Lambda", icon: <FaCloud className="text-2xl" />, color: "bg-orange-100 text-orange-600" },
        { name: "DynamoDB", icon: <FaDatabase className="text-2xl" />, color: "bg-red-100 text-red-600" },
        { name: "Cognito", icon: <FaShieldAlt className="text-2xl" />, color: "bg-green-100 text-green-600" },
        { name: "TailwindCSS", icon: <FaGlobe className="text-2xl" />, color: "bg-teal-100 text-teal-600" },
        { name: "Google Maps", icon: <FaMapMarkerAlt className="text-2xl" />, color: "bg-blue-100 text-blue-600" }
    ];

    const teamMembers = [
        { name: "Prathamesh Lonare", role: "Frontend Lead & Project Manager", email: "prathameshlonare9@gmail.com" },
        { name: "Swapnil Kumbhare", role: "Backend Lead & Database Expert", email: "swapnilkumbhare706@gmail.com" },
        { name: "Sayukta Giradkar", role: "Project Coordinator & Quality Assurance", email: "sayuktagiradkar26@gmail.com" },
        { name: "Sakshi Kaurase", role: "Database Specialist & Backend Developer", email: "kaurasesakshi1@gmail.com" },
        { name: "Sanchi Borkar", role: "UI/UX Designer & Frontend Developer", email: "borkarsanchi84@gmail.com" }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#FDF0D5] to-white">
            {/* Hero Section */}
            <section className="relative py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#0C3B2E] mb-6"
                    >
                        About <span className="text-[#6D9773]">Dorm & Dish</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-xl text-gray-700 max-w-3xl mx-auto mb-8"
                    >
                        A comprehensive cloud-based web application designed to help students find safe, affordable accommodation and mess services near their colleges. The platform connects students with verified room and mess providers, offering seamless searching, filtering, and booking capabilities.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="flex flex-wrap justify-center gap-4"
                    >
                        <Button className="bg-[#6D9773] hover:bg-[#4A6F57] text-white px-6 py-3 rounded-xl text-lg" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
                            Learn More
                        </Button>
                        <Button variant="outline" className="border-[#6D9773] text-[#6D9773] hover:bg-[#6D9773] hover:text-white px-6 py-3 rounded-xl text-lg" onClick={() => navigate('/contact')}>
                            Contact Us
                        </Button>
                    </motion.div>
                </div>
            </section>

            {/* Project Overview */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FDF0D5]/50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-3xl font-bold text-[#0C3B2E] mb-6">Final Year Project Overview</h2>
                            <p className="text-gray-700 text-lg mb-4">
                                <strong>Dorm & Dish</strong> is a comprehensive student accommodation and mess service finder developed as a final year project by a team of Computer Engineering students. The application aims to solve the common problem of finding reliable and safe accommodation near colleges.
                            </p>
                            <p className="text-gray-700 text-lg">
                                Built using modern technologies and cloud infrastructure, this platform provides a seamless experience for both students and property owners, ensuring transparency, security, and convenience.
                            </p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="bg-white rounded-2xl p-8 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="text-center">
                                <div className="w-16 h-16 bg-[#6D9773]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaProjectDiagram className="text-[#6D9773] text-2xl" />
                                </div>
                                <h3 className="text-xl font-bold text-[#0C3B2E] mb-2">Project Details</h3>
                                <p className="text-gray-600 mb-2">Final Year Computer Engineering Project</p>
                                <p className="text-gray-600 mb-2">Academic Year: 2025-2026</p>
                                <p className="text-gray-600">Department: Computer Engineering</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Meet Our Team</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Final Year Computer Engineering Students who worked together to create this innovative solution
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        {teamMembers.map((member, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-[#6D9773]/20 text-center"
                            >
                                <div className="w-16 h-16 bg-[#6D9773]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <span className="text-xl font-bold text-[#6D9773]">{member.name.charAt(0)}</span>
                                </div>
                                <h3 className="text-lg font-bold text-[#0C3B2E] mb-1">{member.name}</h3>
                                <p className="text-sm text-[#6D9773] mb-2">{member.role}</p>
                                <p className="text-xs text-gray-600">{member.email}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#FDF0D5]/50">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-3xl font-bold text-[#0C3B2E] mb-6">Our Mission</h2>
                            <p className="text-gray-700 text-lg mb-4">
                                At Dorm & Dish, we believe that finding the right accommodation should be stress-free and transparent. Our mission is to bridge the gap between students and verified accommodation providers, ensuring a safe and comfortable living experience near educational institutions.
                            </p>
                            <p className="text-gray-700 text-lg">
                                We focus on creating a trustworthy platform where students can find quality rooms and mess services without the hassle of unreliable listings or hidden costs.
                            </p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="bg-white rounded-2xl p-8 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="text-center">
                                <div className="w-16 h-16 bg-[#6D9773]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaBuilding className="text-[#6D9773] text-2xl" />
                                </div>
                                <h3 className="text-xl font-bold text-[#0C3B2E] mb-2">Trusted Platform</h3>
                                <p className="text-gray-600">
                                    100% verified listings with transparent pricing and authentic reviews from students.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Key Features</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Designed specifically for students and accommodation providers with a focus on usability and trust.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border border-[#6D9773]/20"
                            >
                                <div className="w-12 h-12 bg-[#6D9773]/10 rounded-lg flex items-center justify-center text-[#6D9773] mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-[#0C3B2E] mb-2">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tech Stack Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#FDF0D5]/50">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Technology Stack</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Built with modern technologies and cloud infrastructure for optimal performance and scalability.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {techStack.map((tech, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className={`${tech.color} rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow duration-300`}
                            >
                                <div className="flex justify-center mb-3">
                                    {tech.icon}
                                </div>
                                <h3 className="font-semibold text-sm">{tech.name}</h3>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Academic Context */}
            <section className="py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold text-[#0C3B2E] mb-4">Academic Project Context</h2>
                        <p className="text-gray-600 max-w-3xl mx-auto">
                            This project was developed as part of our final year curriculum to demonstrate practical application of software engineering principles, cloud computing, and full-stack development skills.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                                <FaGraduationCap className="text-xl" />
                            </div>
                            <h3 className="text-lg font-bold text-[#0C3B2E] mb-2">Educational Purpose</h3>
                            <p className="text-gray-600 text-sm">Developed for final year Computer Engineering course</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                                <FaLaptopCode className="text-xl" />
                            </div>
                            <h3 className="text-lg font-bold text-[#0C3B2E] mb-2">Practical Skills</h3>
                            <p className="text-gray-600 text-sm">Full-stack development and cloud integration</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                                <FaUserFriends className="text-xl" />
                            </div>
                            <h3 className="text-lg font-bold text-[#0C3B2E] mb-2">Team Collaboration</h3>
                            <p className="text-gray-600 text-sm">5-member team working on agile methodology</p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="bg-white rounded-xl p-6 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 mb-4">
                                <FaProjectDiagram className="text-xl" />
                            </div>
                            <h3 className="text-lg font-bold text-[#0C3B2E] mb-2">Real-world Impact</h3>
                            <p className="text-gray-600 text-sm">Solving actual student accommodation challenges</p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Statistics Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="bg-white rounded-xl p-8 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-16 h-16 bg-[#6D9773]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaUsers className="text-[#6D9773] text-2xl" />
                            </div>
                            <h3 className="text-3xl font-bold text-[#0C3B2E] mb-2">5</h3>
                            <p className="text-gray-600">Team Members</p>
                        </motion.div>
                        
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="bg-white rounded-xl p-8 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-16 h-16 bg-[#6D9773]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaProjectDiagram className="text-[#6D9773] text-2xl" />
                            </div>
                            <h3 className="text-3xl font-bold text-[#0C3B2E] mb-2">1</h3>
                            <p className="text-gray-600">Major Project</p>
                        </motion.div>
                        
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="bg-white rounded-xl p-8 shadow-lg border border-[#6D9773]/20"
                        >
                            <div className="w-16 h-16 bg-[#6D9773]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaGraduationCap className="text-[#6D9773] text-2xl" />
                            </div>
                            <h3 className="text-3xl font-bold text-[#0C3B2E] mb-2">2026</h3>
                            <p className="text-gray-600">Graduation Year</p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-[#6D9773] to-[#4A6F57]">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-3xl sm:text-4xl font-bold text-white mb-6"
                    >
                        Ready to Find Your Perfect Home?
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="text-xl text-white/90 mb-8"
                    >
                        Join thousands of students who have found their ideal accommodation and mess services through our platform.
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="flex flex-wrap justify-center gap-4"
                    >
                        <Button className="bg-white text-[#6D9773] hover:bg-gray-100 px-8 py-3 rounded-xl text-lg font-semibold" onClick={() => navigate('/rooms')}>
                            Start Searching
                        </Button>
                        <Button variant="outline" className="border-white text-white hover:bg-white hover:text-[#6D9773] px-8 py-3 rounded-xl text-lg" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
                            Learn More
                        </Button>
                    </motion.div>
                </div>
</section>

<Footer />
</div>
);
};

export default AboutPage;