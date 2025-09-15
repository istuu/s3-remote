package routes

import (
	"github.com/gin-gonic/gin"
	"github.com/yourorg/yourapp/internal/controllers"
)

func RegisterRoutes(r *gin.Engine) {
	r.GET("/health", controllers.HealthCheck)
	r.POST("/files/upload", controllers.UploadFile)
	r.GET("/files", controllers.ListFiles)
	r.DELETE("/files/delete", controllers.DeleteFile)
	r.PUT("/files/rename", controllers.RenameFile)
}
