import { useState } from 'react'
import './App.css'

function App() {
  const actionShorten = 'shorten'
  const actionQR = 'qr'
  const shortenUrl = `http://localhost:${import.meta.env.VITE_BACKEND_PORT}/shorten`
  const genQRUrl = `http://localhost:${import.meta.env.VITE_BACKEND_PORT}/genQR`
  const [usrAction, setUsrAction] = useState<string>(actionShorten)
  const [urlInput, setUrlInput] = useState<string>('')
  const [reqResult, setReqResult] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)


  const shorten = () => {
    setReqResult('')
    setUsrAction(actionShorten)
  }

  const genQR = () => {
    setReqResult('')
    setUsrAction(actionQR)
  }

  const enterURL = (ev: React.ChangeEvent<HTMLInputElement>) => {
    setUrlInput(ev.target.value)
  }

  const req = async () => {
    setIsLoading(true)
    setReqResult('')
    let reqUrl = usrAction === actionShorten ? shortenUrl : genQRUrl
    try {
      const response = await fetch(reqUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: urlInput }),
      });

      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const result = await response.json();
      console.log(result);
      setReqResult(usrAction === actionShorten ? result.shorturl : result.qr_base64)
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.table(error);
      }
    } finally {
      setIsLoading(false)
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
              className={'border-2 border-blue-500 p-2 text-white rounded-sm bg-blue-700 hover:bg-blue-300 hover:text-black '
                + (isLoading ? 'pointer-events-none ' : ' ')}
              onClick={shorten}
              disabled={isLoading}
            >
              Shorten Url
            </button>
            <button
              className={'border-2 border-blue-500 p-2 text-white rounded-sm bg-blue-700 hover:bg-blue-300 hover:text-black '
                + (isLoading ? 'pointer-events-none ' : ' ')}
              onClick={genQR}
              disabled={isLoading}
            >
              Generate QR Code
            </button>
          </div>
          <div className='flex justify-center gap-2 '>
            <input
              onChange={enterURL}
              value={urlInput}
              type="text" placeholder='Enter URL' className='p-2 focus:outline-2 outline-1 outline-solid outline-neutral-500 ' />

            <button
              onClick={req}
              disabled={isLoading}
              className={'border-2 border-blue-300 bg-cyan-500 p-2 text-white  rounded-sm bg-blue-700 hover:bg-blue-300 hover:text-black '
                + (isLoading ? 'pointer-events-none ' : ' ')
              }
            >
              {usrAction == actionShorten ? 'Shorten Url' : 'Generate QR'}
            </button>
          </div>
        </section>

        {
          reqResult &&
          <section className='flex flex-col'>
            <h3>Result:</h3>
            <div>
              {usrAction == actionShorten
                ? reqResult
                : <img src={'data:image/png;base64,' + reqResult} alt="qr code" />
              }
            </div>
          </section>
        }

      </main>

      <footer className='text-center'>
        By <a href='https://github.com/martinProg123' className='text-blue-500'>Martin</a>
      </footer>

    </div>
  )
}

export default App
