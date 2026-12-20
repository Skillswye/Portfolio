import React from 'react'
import Hero from './Hero.jsx'
import HomeWork from './HomeWork.jsx'
import useDocumentTitle from './useDocumentTitle.js'

export default function HomePage() {
  useDocumentTitle('Ziye Zhao — Systems & Technical Designer')
  return (
    <>
      <Hero />
      <HomeWork />
    </>
  )
}