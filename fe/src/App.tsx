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
  const [hasError, setHasError] = useState<boolean>(false)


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
    setHasError(false)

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
      setHasError(true)
      if (error instanceof Error) {
        console.error(error.message);
        setReqResult("Invalid Input")
      } else {
        console.table(error);
        setReqResult('Please try again')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex flex-col pt-6  bg-background text-neutral-50 w-full'>
      <main className='flex-1 flex flex-col gap-4 max-w-xl w-full mx-auto'>

        <div className='flex flex-col gap-4'>
          <h1 className='text-center text-3xl font-bold'>URL Shortener</h1>
          <h2 className='text-center text-lg font-semibold text-surface-soft'>Paste the URL to be shortened</h2>
        </div>

        <section className='flex flex-col gap-y-4'>
          {/* button group */}
          <div className='flex justify-center gap-x-4'>
            <button
              className={'cursor-pointer  rounded-sm border-neutral-50 border px-5 py-2 font-semibold '
                + (isLoading ? ' pointer-events-none ' : ' ')
                + (usrAction == actionShorten ? ' text-background-soft bg-surface ' : ' bg-background-soft text-surface hover:bg-neutral-700 ')

              }
              onClick={shorten}
              disabled={isLoading}
            >
              Short Url
            </button>
            <button
              className={'cursor-pointer  rounded-sm border-neutral-50 border px-5 py-2  font-semibold'
                + (isLoading ? ' pointer-events-none ' : ' ')
                + (usrAction == actionQR ? ' text-background-soft bg-surface ' : ' bg-background-soft text-surface hover:bg-neutral-700 ')
              }
              onClick={genQR}
              disabled={isLoading}
            >
              QR Code
            </button>
          </div>

          {/* input group */}
          {/* <div className="w-full max-w-xl mx-auto"> */}
          <div className="sm:mx-auto bg-surface mx-4 flex flex-col sm:flex-row sm:w-full max-w-xl overflow-hidden rounded-md border border-neutral-400 bg-white">

            <input
              onChange={enterURL}
              value={urlInput}
              type="text" placeholder='Enter URL'
              className='sm:flex-1 px-3 py-2 text-lg sm:text-base  outline-none text-neutral-900' />

            <button
              onClick={req}
              disabled={isLoading}
              className={'cursor-pointer  mt-2 sm:mt-0 sm:border-l border-neutral-400 px-4 py-2 bg-primary text-white  hover:bg-primary-hover disabled:opacity-50 '
                + (isLoading ? 'pointer-events-none ' : ' '

                )
              }
            >
              {
                // isLoading
                // ? 'loading...'
                // : 
                (usrAction == actionShorten ? 'Shorten Url' : 'Generate QR')
              }
            </button>
          </div>
          {/* </div> */}

        </section>

        {
          reqResult &&
          <section
            className='flex flex-col justify-center gap-4 mx-4 sm:mx-0 bg-background-soft p-4 border border-neutral-500 rounded-sm '>
            <h3 className='text-center font-semibold '>Result:</h3>
            <div className=''>
              {
                !hasError
                  ? usrAction == actionShorten
                    ?
                    <p className='text-center text-accent '>
                      {reqResult}
                    </p>
                    : <img
                      className='mx-auto'
                      src={'data:image/png;base64,' + reqResult} alt="qr code" />

                  : <p className='text-center text-red-700 font-bold'>
                    {reqResult}
                  </p>
              }
            </div>
          </section>
        }

      </main>

      <footer className='text-center p-4 sm:text-base text-sm bg-surface text-background'>
        By <a href='https://github.com/martinProg123' className='text-blue-500'>Martin</a>
      </footer>

    </div>
  )
}

export default App
