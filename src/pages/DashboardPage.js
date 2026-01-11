import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import StudentBookings from '../components/listings/StudentBookings';
import OwnerBookings from '../components/listings/OwnerBookings';
import CreateRoomForm from '../components/listings/CreateRoomForm';
import CreateMessForm from '../components/listings/CreateMessForm';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { CalendarCheck, Home, Utensils } from 'lucide-react';

const DashboardPage = ({ headerContent }) => {
    const { user } = useAuth();
    const isOwner = user?.groups?.includes('owner');
    const [activeTab, setActiveTab] = useState('bookings');

    const renderOwnerDashboard = () => (
        <div className="container mx-auto px-4 py-8">
            <Card className="border-2 border-gray-200">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl">Owner Dashboard</CardTitle>
                        <Badge variant="secondary" className="text-sm">
                            {user?.username}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="bookings" className="flex items-center gap-2">
                                <CalendarCheck className="h-4 w-4" />
                                My Bookings
                            </TabsTrigger>
                            <TabsTrigger value="create-room" className="flex items-center gap-2">
                                <Home className="h-4 w-4" />
                                Create Room
                            </TabsTrigger>
                            <TabsTrigger value="create-mess" className="flex items-center gap-2">
                                <Utensils className="h-4 w-4" />
                                Create Mess
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="bookings" className="mt-4">
                            <OwnerBookings />
                        </TabsContent>
                        <TabsContent value="create-room" className="mt-4">
                            <CreateRoomForm />
                        </TabsContent>
                        <TabsContent value="create-mess" className="mt-4">
                            <CreateMessForm />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {headerContent}
            {isOwner ? renderOwnerDashboard() : <StudentBookings />}
        </div>
    );
};

export default DashboardPage;