import React, { useState } from 'react'
import { supabase } from '../../supabaseClient'
import { Sparkles, Mail, Lock, Loader2 } from 'lucide-react'
import Button from '../ui/Button'

export default function AuthView() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    let error;

    if (isSignUp) {
      const { error: signUpError } = await supabase.auth.signUp({ email, password })
      error = signUpError
      if (!error) setMessage('Please check your email for the confirmation link!')
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      error = signInError
    }

    if (error) setMessage(error.message)
    setLoading(false)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#08271c] p-4 text-white">
      <div className="w-full max-w-md bg-[#0a402d] border border-[#1d532a] rounded-[10px] p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-[#16a34a] rounded-[10px] flex items-center justify-center mb-3 shadow-lg shadow-green-900/50">
             <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">QuestEngine</h1>
          <p className="text-[#ffffff]/50 text-sm">Your adventures, in the cloud.</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#16a34a] uppercase ml-1">Email</label>
            <div className="relative mt-1">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-[#ffffff]/50" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] py-2.5 pl-10 pr-4 text-white focus:border-[#16a34a] outline-none"
                  placeholder="wizard@example.com"
                  required
                />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-[#16a34a] uppercase ml-1">Password</label>
            <div className="relative mt-1">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-[#ffffff]/50" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] py-2.5 pl-10 pr-4 text-white focus:border-[#16a34a] outline-none"
                  placeholder="••••••••"
                  required
                />
            </div>
          </div>

          <Button disabled={loading} className="w-full mt-4">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isSignUp ? 'Create Account' : 'Enter World')}
          </Button>
        </form>

        {message && (
          <div className="mt-4 p-3 bg-[#1d532a] border border-[#16a34a] rounded-[10px] text-xs text-center">
            {message}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-[#ffffff]/50">
          {isSignUp ? "Already have an account?" : "No account yet?"}
          <button onClick={() => { setIsSignUp(!isSignUp); setMessage(''); }} className="ml-2 text-[#16a34a] font-bold hover:underline">
            {isSignUp ? "Sign In" : "Sign Up"}
          </button>
        </div>
      </div>
    </div>
  )
}
