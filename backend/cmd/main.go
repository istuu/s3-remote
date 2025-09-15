package main

import (
	"fmt"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/yourorg/yourapp/internal/config"
	"github.com/yourorg/yourapp/internal/routes"
	"github.com/yourorg/yourapp/internal/utils"
)

func main() {
	cfg := config.LoadConfig()
	utils.Info(fmt.Sprintf("Starting server on port %d", cfg.Port))

	r := gin.Default()

	// Add CORS middleware to allow all origins for local development
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	routes.RegisterRoutes(r)

	addr := fmt.Sprintf(":%d", cfg.Port)
	if err := r.Run(addr); err != nil {
		utils.Info(fmt.Sprintf("Failed to start server: %v", err))
	}
}
