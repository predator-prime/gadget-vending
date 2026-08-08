import Link from 'next/link';
import { PlusCircle, ListOrdered, ShoppingBag, Users } from 'lucide-react';
// Import your Supabase client here. 
import { supabase } from '@/lib/supabase'; 

export default async function AdminDashboard() {
  // 1. Fetch total count of ads from Supabase
  const { count: activeAdsCount } = await supabase
    .from('ads') // Replace 'ads' with your exact Supabase table name if different
    .select('*', { count: 'exact', head: true });

  // 2. Fetch the 5 most recent ads
  const { data: recentAds } = await supabase
    .from('ads')
    .select('*')
    .order('created_at', { ascending: false }) // Assuming your column is 'created_at'
    .limit(5);

  // Fallback to empty array if data is null
  const adsList = recentAds || [];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">Manage your gadget vending platform and active listings.</p>
          </div>
          <Link
            href="/admin/create-ad"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-lg transition-colors shadow-sm text-sm sm:text-base"
          >
            <PlusCircle className="w-5 h-5" />
            Create New Ad
          </Link>
        </div>

        {/* Quick Stats Grid (Mobile Adaptable) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Ads</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{activeAdsCount || 0}</h3>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Orders</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">48</h3>
              </div>
              <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <ListOrdered className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action Navigation Cards */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            <Link
              href="/admin/create-ad"
              className="p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group flex items-start gap-4"
            >
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <PlusCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Post Gadget Ad</h3>
                <p className="text-sm text-gray-500 mt-1">Upload a new device, set price, and add photos.</p>
              </div>
            </Link>

            <Link
              href="/admin/manage-ads"
              className="p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group flex items-start gap-4"
            >
              <div className="p-3 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Manage Listings</h3>
                <p className="text-sm text-gray-500 mt-1">Edit, update status, or delete existing gadget ads.</p>
              </div>
            </Link>

          </div>
        </div>

        {/* Recent Listings Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Listings</h2>
            <Link href="/admin/manage-ads" className="text-sm text-blue-600 hover:underline font-medium">
              View All
            </Link>
          </div>
          
          {adsList.length === 0 ? (
            <p className="text-sm text-gray-500">No gadgets listed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Gadget</th>
                    <th className="py-3 px-4">Condition</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-sm">
                  {adsList.map((ad: any) => (
                    <tr key={ad.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{ad.title}</td>
                      <td className="py-3 px-4 text-gray-600">
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 rounded-full">
                          {ad.condition}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900 font-semibold">
                        {ad.price ? `$${ad.price.toLocaleString()}` : 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-gray-500">
                        {/* Assuming Supabase default column name 'created_at' */}
                        {ad.created_at ? new Date(ad.created_at).toLocaleDateString() : 'Unknown Date'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}