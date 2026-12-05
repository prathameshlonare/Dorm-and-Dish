// src/components/profile/ProfileViewPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getProfile } from "../../api/listingService";
import { useAuth } from "../../context/AuthContext";
import { FaUser, FaCreditCard, FaHome, FaUtensils, FaEdit, FaCheckCircle, FaShieldAlt, FaImage, FaTimesCircle } from "react-icons/fa";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";

const ViewDocumentButton = ({ file, index, label }) => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setOpen(true)}
                className="flex items-center gap-2"
            >
                <FaImage className="text-gray-400" />
                View Document
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{file.name || `${label} ${index + 1}`}</DialogTitle>
                        <DialogDescription>{label}</DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-center items-center bg-gray-100 rounded-lg p-4 min-h-[300px]">
                        <img
                            src={file.url}
                            alt={file.name || `${label} ${index + 1}`}
                            className="max-w-full max-h-[70vh] object-contain rounded-lg"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = '';
                                e.target.alt = 'Failed to load document';
                            }}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

const ProfileViewPage = () => {
    const navigate = useNavigate();
    const { user, refreshProfileStatus } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                if (!cancelled) {
                    if (!data) {
                        setProfile(null);
                    } else if (data.profileType === 'draft') {
                        toast.info("Please complete your profile first.");
                        navigate("/profile/edit", { replace: true });
                        return;
                    } else {
                        setProfile(data);
                        if (data.profileType === 'completed') {
                            refreshProfileStatus();
                        }
                    }
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Failed to fetch profile", error);
                    setProfile(null);
                    if (error.message.includes('404') || error.message.includes('No profile found')) {
                        toast.error("No profile found. Please create your profile first.");
                        navigate("/profile/edit", { replace: true });
                    } else {
                        toast.error("Could not load profile. Please try again.");
                    }
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        fetchProfile();
        return () => { cancelled = true; };
    }, [navigate, refreshProfileStatus]);

    if (loading) {
        return (
            <div className="max-w-6xl mx-auto p-4 sm:p-6 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
                        <div>
                            <div className="h-7 w-32 bg-gray-200 rounded animate-pulse mb-1"></div>
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                    <div className="h-9 w-28 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <div className="h-6 w-32 bg-gray-200 rounded mb-4 animate-pulse"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i}>
                                <div className="h-4 w-24 bg-gray-200 rounded mb-1 animate-pulse"></div>
                                <div className="h-5 w-32 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="h-6 w-40 bg-gray-200 rounded mb-4 animate-pulse"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i}>
                                <div className="h-4 w-20 bg-gray-200 rounded mb-1 animate-pulse"></div>
                                <div className="h-5 w-28 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                        ))}
                        <div className="col-span-2">
                            <div className="h-4 w-28 bg-gray-200 rounded mb-2 animate-pulse"></div>
                            <div className="flex flex-wrap gap-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-7 w-20 bg-gray-200 rounded-full animate-pulse"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    const personal = profile.personal || {};
    const documents = profile.documents || {};
    const identity = documents.identity || {};
    const policeVerification = documents.policeVerification || {};
    const fssai = documents.fssai || {};
    const payment = profile.payment || {};
    const room = profile.room || {};
    const mess = profile.mess || {};
    const serviceType = profile.serviceType || 'room';

    const isOwner = user?.groups?.includes('owner') || user?.role === 'owner';
    const verificationStatus = profile.verificationStatus || user?.verificationStatus;
    const verificationNotes = profile.verificationNotes || user?.verificationNotes;

    const maskedAccount = payment.accountNumber
        ? `•••• •••• ${String(payment.accountNumber).slice(-4)}`
        : 'N/A';

    const renderRoomBudget = () => {
        if (room.budget && typeof room.budget === 'number') {
            return `₹${room.budget.toLocaleString()} / month`;
        }
        if (typeof room.budget === 'string' && room.budget.includes('-')) {
            return room.budget;
        }
        if (room.budgetMin != null && room.budgetMax != null) {
            return `₹${Number(room.budgetMin).toLocaleString()} — ₹${Number(room.budgetMax).toLocaleString()}`;
        }
        return 'N/A';
    };

    const amenityLabels = {
        wifi: "WiFi", electricity: "Electricity", bed: "Bed",
        security: "Security", laundry: "Laundry", tv: "TV",
        geyser: "Geyser", ac: "AC", meals: "Meals",
        washing_machine: "Washing Machine", fridge: "Fridge",
        balcony: "Balcony", parking: "Parking",
        power_backup: "Power Backup", water_purifier: "Water Purifier",
        housekeeping: "Housekeeping"
    };

    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-6 bg-gray-50 min-h-screen">

            {/* Header */}
            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <FaUser className="text-green-600 text-xl" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
                        <p className="text-sm text-gray-500">
                            {isOwner
                                ? (serviceType === 'both' ? 'Room & Mess Owner' : `${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Owner`)
                                : 'Student'}
                        </p>
                    </div>
                </div>
                <Button onClick={() => navigate("/profile/edit")}>
                    <FaEdit className="mr-2" /> Edit Profile
                </Button>
            </div>

            {/* Verification Status Banner (Owners Only) */}
            {isOwner && (
                <>
                    {verificationStatus === 'approved' && (
                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <FaCheckCircle className="text-green-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-green-800">Profile Verified</h3>
                                <p className="text-sm text-green-700">Your owner profile has been verified by an admin. You can now create listings.</p>
                            </div>
                        </div>
                    )}
                    {verificationStatus === 'pending' && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <FaShieldAlt className="text-amber-600" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-amber-800">Verification Pending</h3>
                                <p className="text-sm text-amber-700">Your owner profile is awaiting admin verification. You cannot create listings until approved.</p>
                            </div>
                        </div>
                    )}
                    {verificationStatus === 'rejected' && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <FaTimesCircle className="text-red-600" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-red-800">Profile Rejected</h3>
                                <p className="text-sm text-red-700">Your owner profile was not approved. Please update your information and resubmit.</p>
                                {verificationNotes && (
                                    <div className="mt-2 bg-white border border-red-200 rounded-lg p-3">
                                        <p className="text-xs font-medium text-red-800">Reason:</p>
                                        <p className="text-sm text-red-700">{verificationNotes}</p>
                                    </div>
                                )}
                                <Button
                                    onClick={() => navigate("/profile/edit")}
                                    variant="outline"
                                    className="mt-3 border-red-300 text-red-700 hover:bg-red-50"
                                    size="sm"
                                >
                                    <FaEdit className="mr-2" /> Update & Resubmit
                                </Button>
                            </div>
                        </div>
                    )}
                    {!verificationStatus && (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <FaShieldAlt className="text-gray-500" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Verification Not Submitted</h3>
                                <p className="text-sm text-gray-600">Your profile has not been submitted for verification yet. Complete your profile to get started.</p>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* 1. Personal Details */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-green-800 border-b pb-2">
                    <FaUser className="text-green-600" /> Personal Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Full Name</p>
                        <p className="font-medium text-gray-800">{personal.firstName || 'N/A'} {personal.lastName || ''}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Email</p>
                        <p className="font-medium text-gray-800">{personal.email || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Phone No.</p>
                        <p className="font-medium text-gray-800">{personal.phone || 'N/A'}</p>
                    </div>
                    {isOwner && personal.whatsapp && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">WhatsApp</p>
                            <p className="font-medium text-gray-800">{personal.whatsapp}</p>
                        </div>
                    )}
                    {!isOwner && personal.altPhone && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Alternate No.</p>
                            <p className="font-medium text-gray-800">{personal.altPhone}</p>
                        </div>
                    )}
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Gender</p>
                        <p className="font-medium text-gray-800 capitalize">{personal.gender || 'N/A'}</p>
                    </div>
                    {!isOwner && personal.college && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">College Name</p>
                            <p className="font-medium text-gray-800">{personal.college}</p>
                        </div>
                    )}
                    {!isOwner && personal.collegeAddress && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">College Address</p>
                            <p className="font-medium text-gray-800">{personal.collegeAddress}</p>
                        </div>
                    )}
                    {personal.address && (
                        <div className="md:col-span-2">
                            <p className="text-sm text-gray-500 mb-1">Address</p>
                            <p className="font-medium text-gray-800">{personal.address}</p>
                        </div>
                    )}
                    {isOwner && personal.bio && (
                        <div className="md:col-span-2">
                            <p className="text-sm text-gray-500 mb-1">About</p>
                            <p className="font-medium text-gray-800">{personal.bio}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Owner Sections */}
            {isOwner && (
                <>
                    {/* 2. Identity Verification */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800 border-b pb-2">
                            <FaCheckCircle className="text-blue-600" /> Identity Verification
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">ID Type</p>
                                <p className="font-medium text-gray-800 capitalize">{identity.idProofType || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">ID Number</p>
                                <p className="font-medium text-gray-800">{identity.idNumber || 'N/A'}</p>
                            </div>
                            <div className="md:col-span-2">
                                <p className="text-sm text-gray-500 mb-2">Uploaded Documents</p>
                                <div className="flex flex-wrap gap-2">
                                    {identity.uploadedFiles?.length > 0 ? (
                                        identity.uploadedFiles.map((file, index) => (
                                            <ViewDocumentButton
                                                key={index}
                                                file={file}
                                                index={index}
                                                label="Identity Document"
                                            />
                                        ))
                                    ) : (
                                        <span className="text-gray-400 italic">No documents uploaded</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. Police Verification (room or both) */}
                    {['room', 'both'].includes(serviceType) && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800 border-b pb-2">
                                <FaShieldAlt className="text-blue-600" /> Police Verification
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Status</p>
                                    <p className={`font-medium capitalize ${policeVerification.status === 'verified' ? 'text-green-600' :
                                            policeVerification.status === 'pending' ? 'text-yellow-600' :
                                                'text-gray-500'
                                        }`}>
                                        {policeVerification.status === 'not_applied' ? 'Not Applied Yet' :
                                            policeVerification.status === 'verified' ? 'Verified' :
                                                policeVerification.status === 'pending' ? 'Pending' : 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-2">Certificate</p>
                                    <div className="flex flex-wrap gap-2">
                                        {policeVerification.certificateFiles?.length > 0 ? (
                                            policeVerification.certificateFiles.map((file, index) => (
                                                <ViewDocumentButton
                                                    key={index}
                                                    file={file}
                                                    index={index}
                                                    label="Police Verification Certificate"
                                                />
                                            ))
                                        ) : (
                                            <span className="text-gray-400 italic">No certificate uploaded</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 4. FSSAI Details (mess or both) */}
                    {['mess', 'both'].includes(serviceType) && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-orange-800 border-b pb-2">
                                <FaUtensils className="text-orange-600" /> FSSAI Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">License Number</p>
                                    <p className="font-medium text-gray-800">{fssai.licenseNumber || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-2">Certificate</p>
                                    <div className="flex flex-wrap gap-2">
                                        {fssai.certificateFiles?.length > 0 ? (
                                            fssai.certificateFiles.map((file, index) => (
                                                <ViewDocumentButton
                                                    key={index}
                                                    file={file}
                                                    index={index}
                                                    label="FSSAI Certificate"
                                                />
                                            ))
                                        ) : (
                                            <span className="text-gray-400 italic">No certificate uploaded</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 5. Payment Details */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-indigo-800 border-b pb-2">
                            <FaCreditCard className="text-indigo-600" /> Payment Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Account Holder Name</p>
                                <p className="font-medium text-gray-800">{payment.accountHolderName || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Account Number</p>
                                <p className="font-medium text-gray-800">{maskedAccount}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">IFSC Code</p>
                                <p className="font-medium text-gray-800">{payment.ifscCode || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">UPI ID</p>
                                <p className="font-medium text-gray-800">{payment.upiId || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Student Sections */}
            {!isOwner && (
                <>
                    {/* Room Preferences */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800 border-b pb-2">
                            <FaHome className="text-blue-600" /> Room Preferences
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Preferred Room Type</p>
                                <p className="font-medium text-gray-800 capitalize">{room.roomType || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Budget</p>
                                <p className="font-medium text-gray-800">{renderRoomBudget()}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-gray-500 mb-2">Amenities Required</p>
                                <div className="flex flex-wrap gap-2">
                                    {room.amenities?.length > 0 ? (
                                        room.amenities.map((item, index) => (
                                            <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-100">
                                                {amenityLabels[item] || item}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-400 italic">None selected</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mess Preferences */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-orange-800 border-b pb-2">
                            <FaUtensils className="text-orange-600" /> Mess Preferences
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Monthly Budget</p>
                                <p className="font-medium text-gray-800">{mess.budget ? `₹${mess.budget}` : 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Food Preference</p>
                                <p className="font-medium text-gray-800 capitalize">{mess.foodPref || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Service Type</p>
                                <p className="font-medium text-gray-800 capitalize">{mess.serviceType || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ProfileViewPage;