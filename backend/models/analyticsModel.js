const { DataTypes } = require("sequelize");
const db = require("../config/db");

const EmailInquiry = db.define(
  "EmailInquiry",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    sender: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    budget: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    source: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    origin: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(
        "New Inquiry",
        "In Review",
        "Contacted",
        "Closed",
        "Archived"
      ),
      allowNull: false,
      defaultValue: "New Inquiry",
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    journey: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    inquiryDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "inquiry_date",
    },
  },
  {
    tableName: "email_inquiries",
    indexes: [
      { fields: ["status"] },
      { fields: ["source"] },
      { fields: ["inquiry_date"] },
    ],
  }
);

const AcquisitionChannel = db.define(
  "AcquisitionChannel",
  {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    handle: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    visitors: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    share: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    emailsSent: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "emails_sent",
    },
    trend: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    brandColor: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: "brand_color",
    },
    badge: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
  },
  {
    tableName: "acquisition_channels",
  }
);

const TopVisitedPage = db.define(
  "TopVisitedPage",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    path: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    views: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    share: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    avgTime: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: "avg_time",
    },
    bounce: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    isConversionHub: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "is_conversion_hub",
    },
  },
  {
    tableName: "top_visited_pages",
  }
);

const DomesticCityTraffic = db.define(
  "DomesticCityTraffic",
  {
    id: {
      type: DataTypes.STRING(36),
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    visitors: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    share: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    emails: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    growth: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
  },
  {
    tableName: "domestic_city_traffics",
  }
);

module.exports = {
  EmailInquiry,
  AcquisitionChannel,
  TopVisitedPage,
  DomesticCityTraffic,
};
