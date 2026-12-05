import { createContext, useContext } from 'react'
import profile from '../data/profile.json'

// All site content lives in src/data/profile.json and ships with the build:
// edit the file, commit, push, and Netlify redeploys it. (Live numbers —
// PRs, LeetCode, GfG — come from their own functions, not from here.)
const ProfileContext = createContext(profile)

export function ProfileProvider({ children }) {
  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>
}

export function useProfile() {
  return useContext(ProfileContext)
}
