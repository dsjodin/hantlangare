import Link from 'next/link';

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Welcome to Tidlogg
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Modern time tracking for construction workers
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-4xl mb-4">📱</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">NFC & QR Codes</h3>
          <p className="text-gray-600">
            Quick site access via NFC tags or QR code scanning
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-4xl mb-4">⏱️</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Time Logging</h3>
          <p className="text-gray-600">
            Log hours with simple clock in/out or manual entry
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Reports & Analytics</h3>
          <p className="text-gray-600">
            Track hours, generate reports, and export data
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-8 text-center mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Ready to get started?
        </h2>
        <p className="text-gray-700 mb-6">
          Scan a site QR code or log in to access your account
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth"
            className="bg-primary-600 text-white px-8 py-3 rounded-md hover:bg-primary-700 transition font-medium"
          >
            Log In
          </Link>
          <Link
            href="/log"
            className="bg-white text-primary-600 border-2 border-primary-600 px-8 py-3 rounded-md hover:bg-primary-50 transition font-medium"
          >
            Log Time
          </Link>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          How It Works
        </h2>
        <div className="space-y-6">
          <div className="flex items-start">
            <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Scan Site Code</h3>
              <p className="text-gray-600">
                Use your phone to scan the NFC tag or QR code at your construction site
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Quick Authentication</h3>
              <p className="text-gray-600">
                Select your name, enter PIN, or use magic link - whatever your site uses
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Log Your Time</h3>
              <p className="text-gray-600">
                Clock in/out for the day or enter your hours manually with task details
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 flex-shrink-0">
              4
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">View Reports</h3>
              <p className="text-gray-600">
                Track your hours, view history, and export timesheets
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
