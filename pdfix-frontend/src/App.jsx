
import './App.css'
import Footer from './components/Footer'
import Header from './components/Header'
import UploadSection from './components/UploadSection'

function App() {

  return (
    <div className='flex flex-col min-h-screen bg-gray-50 text-gray-800'>
        <Header />
        <main className="flex-grow flex items-center justify-center p-6">
          <UploadSection />
        </main>
        <Footer />
    </div>
  )
}

export default App
