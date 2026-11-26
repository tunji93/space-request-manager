using ClinicSpace.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClinicSpace.Api.Data.Configurations;

public class SiteConfiguration : IEntityTypeConfiguration<Site>
{
    public void Configure(EntityTypeBuilder<Site> builder)
    {
        builder.ToTable("Sites");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Name)
            .IsRequired()
            .HasMaxLength(150);

        builder.HasIndex(s => new { s.RegionId, s.Name })
            .IsUnique();

        builder.HasOne(s => s.Region)
            .WithMany(r => r.Sites)
            .HasForeignKey(s => s.RegionId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}