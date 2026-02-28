import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className=''>
      <main className='flex flex-col gap-4'>

        <div className=''>
          <h1 className='text-center text-xl font-bold'>URL Shortener</h1>
          <h2 className='text-center'>Paste the URL to be shortened</h2>
        </div>

        <section className=''>
          <div>
            <button>Shorten Url</button>
            <button>Generate QR Code</button>
          </div>
          <div>dsfawe</div>
        </section>
        
        <section>
          <h3>Result:</h3>
        </section>

      </main>

      <footer className='text-center'>
        By <a href='https://github.com/yourusername' className='text-blue-500'>Martin</a>
      </footer>

    </div>
  )
}

export default App
