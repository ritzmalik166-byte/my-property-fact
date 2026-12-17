"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
// import { useEffect } from "react";

import img1 from "../assets/Gallery_1.jpg";
import img2 from "../assets/Gallery_2.jpg";
import img3 from "../assets/Gallery_3.jpg";
import img4 from "../assets/Gallery_4.jpg";
import img5 from "../assets/Gallery_5.jpg";
import img6 from "../assets/Gallery_6.jpg";
import img7 from "../assets/Gallery_1.jpg";
import img8 from "../assets/Gallery_2.jpg";
import img9 from "../assets/Gallery_3.jpg";
import img10 from "../assets/Gallery_4.jpg";
import img11 from "../assets/Gallery_5.jpg";
import img12 from "../assets/Gallery_6.jpg";

const galleryImages = [
  img1,
  img2,
  img3,
  img4,
  img5,
  img6,
  img7,
  img8,
  img9,
  img10,
  img11,
  img12,
];

export default function Gallery() {
  // useEffect(() => {
  //   const gallerySwiper = new Swiper(".swiper-gallery", {
  //     slidesPerView: 1,
  //     spaceBetween: 10,
  //     breakpoints: {
  //       640: {
  //         slidesPerView: 1,
  //         spaceBetween: 15,
  //       },
  //       768: {
  //         slidesPerView: 2,
  //         spaceBetween: 20,
  //       },
  //       1024: {
  //         slidesPerView: 3,
  //         spaceBetween: 25,
  //       },
  //       1280: {
  //         slidesPerView: 4,
  //         spaceBetween: 30,
  //       },
  //     },
  //     pagination: false,
  //     navigation: false,
  //     autoplay: true,
  //   });

  //   // Cleanup on unmount
  //   return () => {
  //     gallerySwiper.destroy();
  //   };
  // }, []);

  return (
    <section
      id="gallery"
      className="py-5 px-3"
      style={{ backgroundColor: "#213E33" }}
    >
      <div className="container">
        <h2
          className="text-white text-center fw-bold mb-4"
          style={{ fontSize: "2.25rem" }}
        >
          Gallery
        </h2>

        <Swiper
          spaceBetween={20}
          slidesPerView={1}
          loop={true}
          pagination={{ clickable: true }}
          navigation
          autoplay={{ delay: 3000 }}
          breakpoints={{
            576: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            992: { slidesPerView: 4 },
          }}
          modules={[Autoplay, Pagination, Navigation]}
          className="swiper-gallery"
        >
          {galleryImages.map((imgObj, index) => (
            <SwiperSlide key={index} className="rounded overflow-hidden">
              <Image
                src={imgObj}
                alt={`Gallery Image ${index + 1}`}
                title={`Gallery Image ${index + 1}`}
                quality={75}
                sizes="(max-width: 575px) 100vw, (max-width: 767px) 50vw, (max-width: 991px) 33vw, 25vw"
                className="img-fluid w-100"
                style={{
                  height: "300px",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
                data-aos="fade-up"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
