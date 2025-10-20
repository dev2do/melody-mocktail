"use client";
import React from "react";
import { Home, Building2, Users } from "lucide-react";
import Link from "next/link";
import { Meteors } from "../magicui/meteors";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

const ServiceHeroCards = () => {
  const services = [
    {
      id: "rentals",
      title: "Rentals",
      bgColor: "bg-[#fff]",
      items: [
        {
          icon: Building2,
          label: "Find Properties",
          link: "/rentals/posting?view=list",
        },
        { icon: Home, label: "Find Seekers", link: "/rentals/seeking" },
      ],
      viewAllLink: "/rentals",
      viewAllText: "View all",
    },
    {
      id: "travel",
      title: "Travel",
      bgColor: "bg-[#fff]",
      items: [
        {
          icon: Users,
          label: "Find Companions",
          link: "/travel-companion/seeking",
        },
        // { icon: Plane, label: "Flights", link: "/flights" },
      ],
      viewAllLink: "/travel-companion/seeking",
      viewAllText: "View all",
    },
  ];

  return (
    <div className="w-full py-3 px-2 sm:py-4 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-2 sm:gap-3 max-w-5xl w-full mx-auto">
          {services.map((service) => (
            <div
              key={service.id}
              className={`${service.bgColor} rounded-lg p-3 sm:p-4 hover:shadow-lg transition-all duration-300 relative overflow-hidden border border-gray-200 hover:border-gray-300`}
            >
              <Meteors number={10} className="absolute inset-0" />
              <div className="flex justify-center items-center mb-2 sm:mb-2 relative z-10">
                <BlackGradientTitle variant="service">
                  {service.title}
                </BlackGradientTitle>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:gap-3 relative z-10">
                <div
                  className={
                    service.items.length === 1
                      ? "flex justify-center items-center"
                      : "grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3"
                  }
                >
                  {service.items.map((item, itemIndex) => {
                    const IconComponent = item.icon;
                    return (
                      <div key={itemIndex} className="w-full">
                        <Link href={item.link}>
                          <div className="flex flex-col items-center p-2 sm:p-3 bg-white rounded-lg border border-gray-200 hover:border-[#EE436B] hover:shadow-md transition-all duration-300 cursor-pointer group min-h-[70px] sm:min-h-[80px] justify-center transform hover:scale-[1.02] active:scale-95">
                            <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center mb-2 sm:mb-2 group-hover:from-[#EE436B]/10 group-hover:to-[#EE436B]/20 transition-all duration-300">
                              <IconComponent
                                size={16}
                                className="text-gray-600 group-hover:text-[#EE436B] transition-colors duration-300"
                              />
                            </div>
                            <span className="text-xs sm:text-sm font-semibold text-gray-700 text-center group-hover:text-[#EE436B] transition-colors duration-300 leading-tight">
                              {item.label}
                            </span>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServiceHeroCards;
