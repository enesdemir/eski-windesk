import { Link } from "react-router-dom";

type FeatureProps = {
  icon: string;
  title: string;
  description: string;
  to: string;
  extra_to?: string;
};

const Feature = ({ icon, title, description, to, extra_to }: FeatureProps) => {
  return (
    <div
    
      className="col-3 md:col-3 my-4 surface-200 border-round-3xl relative mx-6 p-5"
      style={{ opacity: 0.8 }}
    >
      <span className="p-3  mb-3 inline-block" style={{ borderRadius: "10px" }}>
        <i className={`pi ${icon} text-4xl text-blue-500`}></i>
      </span>
      <div className="text-900 text-xl mb-3 font-medium">{title}</div>
      <span className="text-700 line-height-3">{description}</span>
      {/* {extra_to &&
        (extra_to.startsWith("http") ? (
          <a
            href={extra_to}
            className="text-blue-500 hover:text-blue-600 absolute border-circle border-1"
            style={{
              right: "0",
              top: "0",
              zIndex: 10,
              width: "40px",
              height: "40px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            beta
          </a>
        ) : (
          <Link
            to={extra_to}
            target="_blank"
            className="text-blue-500 hover:text-blue-600 absolute border-circle border-1"
            style={{
              right: "0",
              top: "0",
              zIndex: 10,
              width: "40px",
              height: "40px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            beta
          </Link>
        ))} */}
    </div>
  );
};

export default Feature;
