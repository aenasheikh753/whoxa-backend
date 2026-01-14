module.exports = (sequelize, DataTypes) => {
    const Call = sequelize.define("Call", {
      call_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      call_type: {
        type: DataTypes.ENUM(
          "audio",
          "video"
        ),
        allowNull: false,
      },
      call_status: {
        type: DataTypes.ENUM(
          "rejected",
          "missed",
          "ongoing",
          "ringing",
          "ended"
        ),
        allowNull: false,
      },
      call_duration: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      start_time: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      end_time: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      users: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        get() {
          const value = this.getDataValue("users");
          return Array.isArray(value) ? value : (value ? JSON.parse(value) : []);
        },
        set(value) {
          this.setDataValue("users", Array.isArray(value) ? JSON.stringify(value) : JSON.stringify([]));
        },
      },
      current_users:{
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        get() {
          const value = this.getDataValue("current_users");
          return Array.isArray(value) ? value : (value ? JSON.parse(value) : []);
        },
        set(value) {
          this.setDataValue("current_users", Array.isArray(value) ? JSON.stringify(value) : JSON.stringify([]));
        },
      },
      room_id: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    });

    Call.associate = function (models) {
        Call.belongsTo(models.Message, {
            foreignKey: "message_id",
            onDelete: 'CASCADE'
        });
        Call.belongsTo(models.Chat, {
            foreignKey: "chat_id",
            onDelete: 'CASCADE'
        })
        Call.belongsTo(models.User, {
            foreignKey: "user_id",
            onDelete: 'CASCADE',
            as: "caller"
        })
    };

    return Call;
}