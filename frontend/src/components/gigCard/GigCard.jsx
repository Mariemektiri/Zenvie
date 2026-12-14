import { Link } from "react-router-dom";
import { FaClock } from "react-icons/fa";
import { useUser } from "../../hooks/useUser";
import { mediaUrl } from "../../utils/media";
import { formatPrice, getRating } from "../../utils/format";
import Avatar from "../avatar/Avatar";
import Stars from "../stars/Stars";
import "./GigCard.scss";

const GigCard = ({ item }) => {
  const { data: seller } = useUser(item.userId);

  return (
    <Link to={`/gig/${item._id}`} className="gig-card">
      <div className="gig-card__media">
        <img src={mediaUrl(item.cover)} alt="" loading="lazy" />
        {item.deliveryTime > 0 && (
          <span className="gig-card__tag">
            <FaClock /> {item.deliveryTime}d
          </span>
        )}
      </div>
      <div className="gig-card__body">
        <div className="gig-card__seller">
          <Avatar src={seller?.img} name={seller?.username || ""} size={26} />
          <span>{seller?.username || " "}</span>
        </div>
        <h3 className="gig-card__title">{item.title}</h3>
        <Stars value={getRating(item)} count={item.starNumber} />
      </div>
      <div className="gig-card__footer">
        <span>Starting at</span>
        <strong>{formatPrice(item.price)}</strong>
      </div>
    </Link>
  );
};

export default GigCard;
