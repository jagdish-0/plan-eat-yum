"use client";
import Link from "next/link";
import Image from "next/image";
import React from "react";
import { motion } from "framer-motion";
import { FaHeart, FaUsers, FaAward } from "react-icons/fa";

export default function About() {
  const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 pb-20">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden bg-gradient-to-r from-purple-600 to-pink-600 py-24 sm:py-32"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ x: -80, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="relative flex justify-center lg:justify-start"
            >
              <div className="relative w-full max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl">
                <Image
                  src="/images/feasto.png"
                  alt="Feasto"
                  width={720}
                  height={480}
                  quality={100}
                  priority
                  className="w-full h-auto transform transition-transform duration-500 hover:scale-105 drop-shadow-2xl scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-full blur-3xl -z-10 scale-125"></div>
              </div>
            </motion.div>
            <motion.div
              initial={{ x: 80, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-white space-y-6 text-center lg:text-left"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight drop-shadow-md">
                Our Culinary Journey
              </h1>
              <p className="text-lg sm:text-xl leading-relaxed opacity-90">
                Crafting exceptional dining experiences since 2010, we bring
                together passion, innovation, and tradition in every dish we
                serve.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Story Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={sectionVariants}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600 inline-block">
            Our Story
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-600 to-pink-600 mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            variants={imageVariants}
            className="relative group overflow-hidden rounded-2xl shadow-xl transform transition-transform duration-300 hover:scale-[1.02]"
          >
            <Image
              src="/images/feasto.png"
              alt="Our Kitchen"
              width={720}
              height={560}
              quality={100}
              className="w-full h-full object-contain p-8 bg-gradient-to-br from-purple-50 to-pink-50"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10 group-hover:opacity-0 transition-opacity"></div>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            variants={sectionVariants}
            className="space-y-6 text-gray-700 leading-relaxed text-lg"
          >
            <p>
              Founded with a passion for culinary excellence, we&apos;ve been serving
              memorable dining experiences for over a decade. Our journey began
              with a simple idea: to create a space where food brings people
              together and creates lasting memories.
            </p>
            <p>
              Today, we continue to push boundaries while staying true to our
              roots, offering an innovative menu that celebrates both tradition
              and creativity.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Values Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={sectionVariants}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600 inline-block">
            Our Values
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-600 to-pink-600 mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            variants={imageVariants}
            className="bg-white p-8 rounded-lg shadow-lg text-center transform transition-transform duration-300 hover:scale-105"
          >
            <FaHeart className="text-4xl text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-3">Passion</h3>
            <p className="text-gray-600">
              We pour our hearts into every dish, ensuring each meal is crafted
              with love and attention to detail.
            </p>
          </motion.div>

          <motion.div
            variants={imageVariants}
            className="bg-white p-8 rounded-lg shadow-lg text-center transform transition-transform duration-300 hover:scale-105"
          >
            <FaUsers className="text-4xl text-blue-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-3">Community</h3>
            <p className="text-gray-600">
              Building lasting relationships with our guests and creating a
              warm, welcoming atmosphere.
            </p>
          </motion.div>

          <motion.div
            variants={imageVariants}
            className="bg-white p-8 rounded-lg shadow-lg text-center transform transition-transform duration-300 hover:scale-105"
          >
            <FaAward className="text-4xl text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-3">Excellence</h3>
            <p className="text-gray-600">
              Committed to delivering the highest quality in every aspect of our
              service.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={sectionVariants}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16 px-4 rounded-2xl">
          <h2 className="text-3xl font-bold mb-6">
            Join Us for an Unforgettable Experience
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Experience the perfect blend of exceptional cuisine, warm
            hospitality, and memorable moments.
          </p>
          <Link
            href="/reservations"
            className="inline-block bg-white text-gray-900 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors transform hover:scale-105 duration-300"
          >
            Make a Reservation
          </Link>
        </div>
      </motion.section>
    </div>
  );
}
