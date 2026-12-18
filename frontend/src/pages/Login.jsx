import { useState } from 'react'

const Login = () => {
  const [email, setEmail] = useState('')

  return (
    <div className='auth-container'>
        <div className='auth-card'>
            <label>
                email
                 <input value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
        </div>
    </div>
  )
}

export default Login