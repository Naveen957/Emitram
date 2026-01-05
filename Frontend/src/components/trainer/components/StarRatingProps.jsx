// ⬆️ All imports go at the very top
import React from "react";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

// ⭐ Star Rating Component
const StarRating = ({ rating, totalStars = 5 ,size="text-2xl"}) => {
  const stars = [];

  for (let i = 1; i <= totalStars; i++) {
    if (rating >= i) {
      stars.push(<FaStar key={i} className={`text-yellow-500 ${size}`} />);
    } else if (rating >= i - 0.5) {
      stars.push(<FaStarHalfAlt key={i} className={`text-yellow-500 ${size}`} />);
    } else {
      stars.push(<FaRegStar key={i} className={`text-yellow-500 ${size}`} />);
    }
  }

  return <div className="flex space-x-1">{stars}</div>;
};

export default StarRating;
