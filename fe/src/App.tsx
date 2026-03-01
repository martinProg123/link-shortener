import { useState } from 'react'
import './App.css'

function App() {
  const btnTxt = 'Shorten Url'
  const [shortBtnTxt, setShortBtnTxt] = useState<string>(btnTxt)
  const [urlInput, setUrlInput] = useState<string>('')

  const shorten = () => {
    setShortBtnTxt(btnTxt)

  }

  const genQR = () => {
    setShortBtnTxt('Generate QR')

  }

  const enterURL = (ev: React.ChangeEvent<HTMLInputElement>) => {
    setUrlInput(ev.target.value)
  }

  const req = async () => {
    try {
      const response = await fetch(urlInput);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const result = await response.json();
      console.log(result);
    } catch (error) {
      if(error instanceof Error){
        console.error(error.message);
      }else{
        console.table(error);
      }
    }
  }

  return (
    <div className=''>
      <main className='flex flex-col gap-4'>

        <div className=''>
          <h1 className='text-center text-3xl font-bold'>URL Shortener</h1>
          <h2 className='text-center'>Paste the URL to be shortened</h2>
        </div>

        <section className='flex flex-col gap-y-4'>
          <div className='flex justify-center gap-x-4'>
            <button
              className='border-2 border-blue-500 p-2 text-white rounded-sm bg-blue-700 hover:bg-blue-300 hover:text-black'
              onClick={shorten}
            >
              Shorten Url
            </button>
            <button
              className='border-2 border-blue-500 p-2 text-white rounded-sm bg-blue-700 
              hover:bg-blue-300 hover:text-black'
              onClick={genQR}

            >Generate QR Code
            </button>
          </div>
          <div className='flex justify-center gap-2 '>
            <input
              onChange={enterURL}
              value={urlInput}
              type="text" placeholder='Enter URL' className='p-2 focus:outline-2 outline-1 outline-solid outline-neutral-500 ' />

            <button
              onClick={req}
              className='border-2 border-blue-300 bg-cyan-500 p-2 text-white  rounded-sm bg-blue-700 hover:bg-blue-300 hover:text-black'
            >
              {shortBtnTxt}
            </button>
          </div>
        </section>

        <section className='flex flex-col'>
          <h3>Result:</h3>
        </section>

      </main>

      <footer className='text-center'>
        By <a href='https://github.com/martinProg123' className='text-blue-500'>Martin</a>
      </footer>

    </div>
  )
}

export default App
