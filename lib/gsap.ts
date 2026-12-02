"use client"

import { gsap } from "gsap"
import { Flip } from "gsap/Flip"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

// Single registration point: import gsap and plugins from here, never from "gsap" directly.
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, Flip)

// Easing defaults from PORTFOLIO_REBUILD.md §5: expo.out for entrances, no bounce/elastic.
gsap.defaults({ ease: "expo.out", duration: 1 })

export { gsap, Flip, ScrambleTextPlugin, ScrollTrigger, SplitText, useGSAP }
