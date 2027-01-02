import * as React from "react"
import { useEffect, useRef, useState, useCallback } from "react"
import { motion } from "motion/react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ArrowRight, Mail, Phone, Headphones } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PillButton } from "@/components/user/shared"
import UserLayout from '@/components/user/layouts/userLayouts'
import { usePageSeo, SITE_URL } from '@/lib/seo'
import { useStudioProfile } from '@/context/studioProfileContext'
import * as d3 from "d3"
import { feature } from "topojson-client"

const smoothEase = [0.25, 0.1, 0.25, 1]

const cityCoordinates = {
  "san francisco": [37.7749, -122.4194],
  "new york": [40.7128, -74.006],
  london: [51.5074, -0.1278],
  tokyo: [35.6762, 139.6503],
  paris: [48.8566, 2.3522],
  moscow: [55.7558, 37.6176],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
  mumbai: [19.076, 72.8777],
  "los angeles": [34.0522, -118.2437],
  chicago: [41.8781, -87.6298],
}

function orthographicRaw(x, y) {
  const cosy = Math.cos(y)
  return [cosy * Math.sin(x), Math.sin(y)]
}

function equirectangularRaw(lambda, phi) {
  return [lambda, phi]
}

function interpolateProjection(raw0, raw1) {
  let t = 0

  const createRawProjection = (alpha) => {
    return (lambda, phi) => {
      const [x0, y0] = raw0(lambda, phi)
      const [x1, y1] = raw1(lambda, phi)
      return [x0 + alpha * (x1 - x0), y0 + alpha * (y1 - y0)]
    }
  }

  const projection = d3.geoProjection(createRawProjection(t))

  const alphaMethod = (value) => {
    if (value !== undefined) {
      t = +value
      const newProjection = d3.geoProjection(createRawProjection(t))

      if (projection.scale()) newProjection.scale(projection.scale())
      if (projection.translate())
        newProjection.translate(projection.translate())
      if (projection.rotate()) newProjection.rotate(projection.rotate())
      if (projection.precision())
        newProjection.precision(projection.precision())

      newProjection.alpha = alphaMethod

      return newProjection
    }
    return t
  }

  projection.alpha = alphaMethod

  return projection
}

export function GlobeWireframe({
  width,
  height,
  className = "aspect-square w-full max-w-150",
  strokeColor = "currentColor",
  strokeWidth = 1.0,
  graticuleColor = "currentColor",
  graticuleOpacity = 0.2,
  sphereOutlineColor = "currentColor",
  sphereOutlineWidth = 1,
  autoRotate = true,
  autoRotateSpeed = 0.5,
  rotateToLocation,
  rotateCities = [],
  rotationSpeed = 3000,
  initialRotation = [0, 0],
  enableInteraction = true,
  showGraticule = true,
  startAsGlobe = true,
  countryFillColor,
  countryHoverColor,
  variant = "wireframe",
  scale = 1,
  backgroundColor,
}) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const [progress] = useState(startAsGlobe ? 0 : 100)
  const [worldData, setWorldData] = useState([])
  const [rotation, setRotation] = useState(initialRotation)
  const [isDragging, setIsDragging] = useState(false)
  const [lastMouse, setLastMouse] = useState([0, 0])
  const [isVisible, setIsVisible] = useState(false)
  const rotationInterval = useRef(null)
  const rotationAnimFrame = useRef(null)
  const rotationStartTime = useRef(null)
  const rotationFrom = useRef([0, 0])
  const rotationTo = useRef([0, 0])
  const animationFrame = useRef(null)
  const [currentCityIndex, setCurrentCityIndex] = useState(0)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const resizeObserver = useRef(null)
  const rotationRef = useRef(rotation)

  useEffect(() => {
    rotationRef.current = rotation
  }, [rotation])

  const useResponsive = !width && !height
  const finalWidth = useResponsive ? dimensions.width : width || 800
  const finalHeight = useResponsive ? dimensions.height : height || 500

  const defaultStrokeColor = strokeColor || "currentColor"
  const defaultGraticuleColor = graticuleColor || "currentColor"
  const defaultSphereOutlineColor = sphereOutlineColor || "currentColor"
  const defaultCountryFillColor =
    countryFillColor || (variant === "solid" ? "currentColor" : "none")
  const defaultBackgroundColor = backgroundColor || "transparent"

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current

    const updateDimensions = () => {
      if (container && useResponsive) {
        const measuredWidth = container.offsetWidth || 300
        setDimensions({ width: measuredWidth, height: measuredWidth })
      }
    }

    updateDimensions()

    if (useResponsive) {
      resizeObserver.current = new ResizeObserver(updateDimensions)
      resizeObserver.current.observe(container)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.1 },
    )

    observer.observe(container)

    return () => {
      if (resizeObserver.current) {
        resizeObserver.current.disconnect()
      }
      observer.unobserve(container)
    }
  }, [useResponsive])

  useEffect(() => {
    const loadWorldData = async () => {
      try {
        const response = await fetch(
          "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
        )
        const world = await response.json()
        const countries = feature(world, world.objects.countries).features
        setWorldData(countries)
      } catch (error) {
        console.error("Error loading world data:", error)
        const fallbackData = [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-180, -90],
                  [180, -90],
                  [180, 90],
                  [-180, 90],
                  [-180, -90],
                ],
              ],
            },
            properties: {},
          },
        ]
        setWorldData(fallbackData)
      }
    }
    loadWorldData()
  }, [])

  useEffect(() => {
    if (!autoRotate || !isVisible || isDragging || rotateCities.length > 0) {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current)
        animationFrame.current = null
      }
      return
    }

    const rotate = () => {
      setRotation((prev) => [(prev[0] + autoRotateSpeed) % 360, prev[1]])
      animationFrame.current = requestAnimationFrame(rotate)
    }

    animationFrame.current = requestAnimationFrame(rotate)

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current)
      }
    }
  }, [autoRotate, autoRotateSpeed, isVisible, isDragging, rotateCities.length])

  const animateRotationTo = useCallback((target, duration = 1200) => {
    if (rotationAnimFrame.current) {
      cancelAnimationFrame(rotationAnimFrame.current)
    }

    rotationFrom.current = rotationRef.current
    rotationTo.current = target
    rotationStartTime.current = performance.now()

    const animate = (time) => {
      const elapsed = time - (rotationStartTime.current || 0)
      const t = Math.min(elapsed / duration, 1)

      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

      const lon =
        rotationFrom.current[0] +
        (rotationTo.current[0] - rotationFrom.current[0]) * eased

      const lat =
        rotationFrom.current[1] +
        (rotationTo.current[1] - rotationFrom.current[1]) * eased

      setRotation([lon, lat])

      if (t < 1) {
        rotationAnimFrame.current = requestAnimationFrame(animate)
      }
    }

    rotationAnimFrame.current = requestAnimationFrame(animate)
  }, [])

  useEffect(() => {
    if (rotateCities.length === 0 || !isVisible) return

    const rotateToNextCity = () => {
      const nextIndex = (currentCityIndex + 1) % rotateCities.length
      const city = rotateCities[nextIndex].toLowerCase()
      const coordinates = cityCoordinates[city]

      if (coordinates) {
        animateRotationTo(
          [-coordinates[1], -coordinates[0]],
          rotationSpeed * 0.6,
        )
        setCurrentCityIndex(nextIndex)
      }
    }

    const city = rotateCities[currentCityIndex].toLowerCase()
    const coordinates = cityCoordinates[city]

    if (coordinates) {
      animateRotationTo(
        [-coordinates[1], -coordinates[0]],
        rotationSpeed * 0.6,
      )
    }

    rotationInterval.current = setInterval(rotateToNextCity, rotationSpeed)

    return () => {
      if (rotationInterval.current) clearInterval(rotationInterval.current)
    }
  }, [
    rotateCities,
    currentCityIndex,
    rotationSpeed,
    isVisible,
    animateRotationTo,
  ])

  useEffect(() => {
    if (!rotateToLocation) return

    let coordinates
    if (typeof rotateToLocation === "string") {
      const city = rotateToLocation.toLowerCase()
      coordinates = cityCoordinates[city] || [0, 0]
    } else {
      coordinates = rotateToLocation
    }

    animateRotationTo([-coordinates[1], -coordinates[0]], 600)
  }, [rotateToLocation, animateRotationTo])

  const handleMouseDown = (event) => {
    if (!enableInteraction) return
    setIsDragging(true)
    const rect = svgRef.current?.getBoundingClientRect()
    if (rect) {
      setLastMouse([event.clientX - rect.left, event.clientY - rect.top])
    }
  }

  const handleMouseMove = (event) => {
    if (!isDragging || !enableInteraction) return
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return

    const currentMouse = [event.clientX - rect.left, event.clientY - rect.top]
    const dx = currentMouse[0] - lastMouse[0]
    const dy = currentMouse[1] - lastMouse[1]

    const t = progress / 100
    let sensitivity

    if (variant === "wireframe") {
      sensitivity = t < 0.5 ? 0.5 : 0.25
    } else {
      sensitivity = 0.5
    }

    setRotation((prev) => [
      prev[0] + dx * sensitivity,
      Math.max(-90, Math.min(90, prev[1] - dy * sensitivity)),
    ])

    setLastMouse(currentMouse)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleMouseLeave = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    if (!svgRef.current || worldData.length === 0 || !isVisible) return
    if (useResponsive && dimensions.width === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    let finalCountryFill = "none"
    let finalStrokeWidth = strokeWidth
    let finalOpacity = 1.0
    let renderGraticule = showGraticule
    let finalGraticuleOpacity = graticuleOpacity
    let finalSphereOutlineWidth = sphereOutlineWidth

    if (variant === "wireframe") {
      finalCountryFill = "none"
      finalStrokeWidth = strokeWidth
      finalOpacity = 1.0
      renderGraticule = showGraticule
      finalGraticuleOpacity = graticuleOpacity
      finalSphereOutlineWidth = sphereOutlineWidth
    } else if (variant === "wireframesolid") {
      finalCountryFill = "none"
      finalStrokeWidth = strokeWidth
      finalOpacity = 1.0
      renderGraticule = false
      finalGraticuleOpacity = 0
      finalSphereOutlineWidth = 1.5
    } else if (variant === "solid") {
      finalCountryFill = defaultCountryFillColor
      finalStrokeWidth = strokeWidth * 0.5
      finalOpacity = 0.3
      renderGraticule = false
      finalGraticuleOpacity = 0
      finalSphereOutlineWidth = 1.5
    }

    if (defaultBackgroundColor !== "transparent") {
      const radius = (Math.min(finalWidth, finalHeight) / 2) * scale * 0.9
      svg
        .append("circle")
        .attr("cx", finalWidth / 2)
        .attr("cy", finalHeight / 2)
        .attr("r", radius)
        .attr("fill", defaultBackgroundColor)
    }

    let projection
    const path = d3.geoPath()

    if (variant === "wireframe") {
      const t = progress / 100
      const alpha = Math.pow(t, 0.5)

      const baseScale = Math.min(finalWidth, finalHeight) / 2
      const scaleRange = d3
        .scaleLinear()
        .domain([0, 1])
        .range([baseScale * 0.9 * scale, baseScale * 0.54 * scale])
      const baseRotate = d3.scaleLinear().domain([0, 1]).range([0, 0])

      projection = interpolateProjection(orthographicRaw, equirectangularRaw)
        .scale(scaleRange(alpha))
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([baseRotate(alpha) + rotation[0], rotation[1]])
        .precision(0.1)

      projection.alpha(alpha)
      path.projection(projection)
    } else {
      projection = d3
        .geoOrthographic()
        .scale((Math.min(finalWidth, finalHeight) / 2) * scale * 0.9)
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(0.1)

      path.projection(projection)
    }

    if (renderGraticule && finalGraticuleOpacity > 0) {
      try {
        const graticule = d3.geoGraticule()
        const graticulePath = path(graticule())
        if (graticulePath) {
          svg
            .append("path")
            .datum(graticule())
            .attr("d", graticulePath)
            .attr("fill", "none")
            .attr("stroke", defaultGraticuleColor)
            .attr("stroke-width", 1)
            .attr("opacity", finalGraticuleOpacity)
        }
      } catch (error) {
        console.error("Error creating graticule:", error)
      }
    }

    svg
      .selectAll(".country")
      .data(worldData)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", (d) => {
        try {
          const pathString = path(d)
          if (!pathString) return ""
          if (
            typeof pathString === "string" &&
            (pathString.includes("NaN") || pathString.includes("Infinity"))
          ) {
            return ""
          }
          return pathString
        } catch {
          return ""
        }
      })
      .attr("fill", finalCountryFill)
      .attr("stroke", defaultStrokeColor)
      .attr("stroke-width", finalStrokeWidth)
      .attr("opacity", finalOpacity)
      .style("visibility", function () {
        const pathData = d3.select(this).attr("d")
        return pathData && pathData.length > 0 && !pathData.includes("NaN")
          ? "visible"
          : "hidden"
      })
      .on("mouseenter", function () {
        if (countryHoverColor && variant === "solid") {
          d3.select(this).attr("fill", countryHoverColor)
        }
      })
      .on("mouseleave", function () {
        if (variant === "solid") {
          d3.select(this).attr("fill", finalCountryFill)
        }
      })

    try {
      const sphereOutline = path({ type: "Sphere" })
      if (sphereOutline) {
        svg
          .append("path")
          .datum({ type: "Sphere" })
          .attr("d", sphereOutline)
          .attr("fill", "none")
          .attr("stroke", defaultSphereOutlineColor)
          .attr("stroke-width", finalSphereOutlineWidth)
          .attr("opacity", variant === "wireframe" ? 1.0 : 0.8)
      }
    } catch (error) {
      console.error("Error creating sphere outline:", error)
    }
  }, [
    worldData,
    progress,
    rotation,
    isVisible,
    finalWidth,
    finalHeight,
    defaultStrokeColor,
    strokeWidth,
    defaultGraticuleColor,
    graticuleOpacity,
    defaultSphereOutlineColor,
    sphereOutlineWidth,
    showGraticule,
    defaultCountryFillColor,
    countryHoverColor,
    variant,
    scale,
    defaultBackgroundColor,
    useResponsive,
    dimensions.width,
  ])

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <svg
        ref={svgRef}
        width={finalWidth}
        height={finalHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={
          useResponsive
            ? "w-full h-full opacity-0 transition-opacity duration-1000"
            : ""
        }
        style={{
          cursor: enableInteraction
            ? isDragging
              ? "grabbing"
              : "grab"
            : "default",
          opacity: useResponsive ? (dimensions.width > 0 ? 1 : 0) : 1,
        }}
      />
    </div>
  )
}

export const FormDots = React.forwardRef(
  ({ className, orientation = "horizontal", decorative = true, ...props }, ref) => {
    const isHorizontal = orientation === "horizontal"
    return (
      <div
        ref={ref}
        role={decorative ? "none" : "separator"}
        aria-orientation={orientation}
        className={cn(
          "shrink-0 flex items-center justify-center overflow-hidden",
          isHorizontal ? "w-full" : "h-full",
          className,
        )}
        {...props}
      >
        <div
          className={cn("relative", isHorizontal ? "w-full h-4" : "h-full w-4")}
        >
          <div
            className={cn(
              "absolute inset-0 bg-repeat",
              "text-neutral-400 dark:text-white/20",
            )}
            style={{
              backgroundImage:
                "radial-gradient(circle, currentColor 0.8px, transparent 0.8px)",
              backgroundSize: isHorizontal ? "6px 100%" : "100% 6px",
              maskImage: isHorizontal
                ? "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)"
                : "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
            }}
          />
        </div>
      </div>
    )
  },
)
FormDots.displayName = "FormDots"

export function ContactWithGlobe({
  title,
  description,
  className,
  contactLinks,
}) {
  const { t } = useTranslation()
  const { publicProfile, whatsappDisplay } = useStudioProfile()
  const resolvedContactLinks = contactLinks || [
    {
      icon: Mail,
      label: publicProfile.contactEmail,
      href: `mailto:${publicProfile.contactEmail}`,
    },
    {
      icon: Phone,
      label: whatsappDisplay,
      href: `tel:+${publicProfile.whatsappNumber}`,
    },
    {
      icon: Headphones,
      label: "support@grovelabs.id",
      href: "mailto:support@grovelabs.id",
    },
  ]
  const displayTitle = title || t('contactPage.title')
  const displayDescription = description || t('contactPage.description')
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({ name: "", company: "", email: "", phone: "", message: "" })
    }, 4000)
  }

  return (
    <section
      className={cn(
        "relative w-full bg-zinc-50 dark:bg-zinc-950 overflow-hidden py-20",
        className,
      )}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center gap-4 mb-12">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease: smoothEase }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-zinc-900 dark:text-white"
          >
            {displayTitle}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.3, ease: smoothEase }}
            className="text-base text-zinc-500 dark:text-zinc-400 max-w-md"
          >
            {displayDescription}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto items-start">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.2, ease: smoothEase }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">
                {t('contactPage.getInTouch')}
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-xs">
                {t('contactPage.getInTouchSub')}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {resolvedContactLinks.map(({ icon: Icon, label, href }, i) => (
                <motion.a
                  key={label}
                  href={href}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: 0.3 + i * 0.1,
                    ease: smoothEase,
                  }}
                  className="group flex items-center gap-3 w-fit text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-200"
                >
                  <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 group-hover:border-emerald-400 dark:group-hover:border-emerald-500/40 group-hover:bg-emerald-50/80 dark:group-hover:bg-emerald-500/10 flex items-center justify-center shrink-0 transition-all duration-200">
                    <Icon className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 group-hover:text-forest dark:group-hover:text-emerald-400 transition-colors duration-200" />
                  </div>
                  {label}
                </motion.a>
              ))}
            </div>

            <div className="relative overflow-hidden h-52">
              <GlobeWireframe
                className="w-full aspect-square max-w-full absolute top-0 left-0"
                variant="wireframesolid"
                autoRotate
                autoRotateSpeed={0.45}
                strokeWidth={0.6}
                graticuleOpacity={0.12}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-white to-transparent" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.35, ease: smoothEase }}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 flex flex-col gap-5"
          >
            <div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-0.5">
                {t('contactPage.sendMessage')}
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {t('contactPage.sendMessageSub')}
              </p>
            </div>

            <FormDots />

            {submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center text-sm font-medium text-forest dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                {t('contactPage.success')}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold tracking-widest uppercase text-zinc-400 dark:text-zinc-500">
                      {t('contactPage.fullName')}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder=""
                      className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 transition-all duration-200"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold tracking-widest uppercase text-zinc-400 dark:text-zinc-500">
                      {t('contactPage.company')}
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, company: e.target.value }))
                      }
                      placeholder=""
                      className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 transition-all duration-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold tracking-widest uppercase text-zinc-400 dark:text-zinc-500">
                      {t('contactPage.emailAddress')}
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder=""
                      className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 transition-all duration-200"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold tracking-widest uppercase text-zinc-400 dark:text-zinc-500">
                      {t('contactPage.phoneNumber', 'Phone Number')}
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, phone: e.target.value.replace(/[^0-9+]/g, '') }))
                      }
                      placeholder=""
                      className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 transition-all duration-200"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold tracking-widest uppercase text-zinc-400 dark:text-zinc-500">
                    {t('contactPage.tellUsYourProject', 'Tell Us Your Project')}
                  </label>
                  <textarea
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Type your message here..."
                    rows={4}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none focus:border-emerald-600 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 resize-none transition-all duration-200"
                  />
                </div>

                <PillButton
                  type="submit"
                  tone="dark"
                  className="w-fit cursor-pointer"
                >
                  {t('contactPage.submit')}
                </PillButton>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default function ContactUs() {
  usePageSeo({
    titleId: 'Hubungi Grove: Konsultasi Jasa Pembuatan Website & Aplikasi Mobile',
    titleEn: 'Contact Grove: Start Your Web or Mobile App Project',
    descriptionId:
      'Diskusikan kebutuhan proyek website, aplikasi mobile iOS & Android, atau sistem cloud Anda bersama tim engineer Grove. Konsultasi gratis dan respons dalam 1 hari kerja.',
    descriptionEn:
      'Have a web, mobile app, or cloud project in mind? Contact Grove engineering leads for a free technical discovery session and project estimate.',
    path: '/contact',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      '@id': `${SITE_URL}/contact#contactpage`,
      name: 'Contact Grove',
      url: `${SITE_URL}/contact`,
      mainEntity: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <UserLayout showFooter={false}>
      <main className="relative min-h-[calc(100vh-80px)] bg-white pt-24 pb-16 sm:pt-32 sm:pb-24">
        <ContactWithGlobe className="bg-transparent py-4 sm:py-8" />
      </main>
    </UserLayout>
  )
}
