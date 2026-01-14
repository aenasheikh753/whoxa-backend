module.exports = (sequelize, DataTypes) => {
    const Broadcast_push_notification = sequelize.define("Broadcast_push_notification", {
      notification_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      title: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "",
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "",
      },
      users:{
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: [],
        get() {
          const value = this.getDataValue("users");
          return Array.isArray(value) ? value : (value ? JSON.parse(value) : []);
        },
        set(value) {
          this.setDataValue("users", Array.isArray(value) ? JSON.stringify(value) : JSON.stringify([]));
        },
      }
  
     
    });
  
  
  
    return Broadcast_push_notification;
  }